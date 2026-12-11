require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

let adminToken;
let user1Token;
let user2Token;
let upcomingEventId;
let pastEventId;

const futureDate = (daysAhead = 5) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString();
};

const pastDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 2);
  return date.toISOString();
};

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST);
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }

  const adminRes = await request(app).post('/api/auth/register').send({
    name: 'Admin',
    email: 'admin@book.com',
    password: 'Password123!',
    role: 'admin'
  });
  adminToken = adminRes.body.token;

  const u1Res = await request(app).post('/api/auth/register').send({
    name: 'Alice',
    email: 'alice@book.com',
    password: 'Password123!'
  });
  user1Token = u1Res.body.token;

  const u2Res = await request(app).post('/api/auth/register').send({
    name: 'Bob',
    email: 'bob@book.com',
    password: 'Password123!'
  });
  user2Token = u2Res.body.token;

  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      eventCode: 'BOOK-01',
      name: 'Rock Concert',
      venue: 'Mumbai Arena',
      category: 'concert',
      dateTime: futureDate(7),
      ticketPrice: 1500,
      seatsAvailable: 10
    });
  upcomingEventId = eventRes.body._id;

  const pastRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      eventCode: 'BOOK-PAST',
      name: 'Past Play',
      venue: 'Prithvi Theatre',
      category: 'theatre',
      dateTime: pastDate(),
      ticketPrice: 500,
      seatsAvailable: 10
    });
  pastEventId = pastRes.body._id;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Bookings & Seats API', () => {
  describe('POST /api/events/:id/book', () => {
    it('should book valid tickets, calculate totalPrice, and decrease seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 3 });

      expect(res.statusCode).toBe(201);
      expect(res.body.tickets).toBe(3);
      expect(res.body.totalPrice).toBe(4500);
      expect(res.body.status).toBe('confirmed');

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(eventsRes.body[0].seatsAvailable).toBe(7);
    });

    it('should reject invalid ticket counts (0, negative, decimal, or exceeding seats)', async () => {
      for (const invalidTickets of [0, -2, 1.5, 11]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${user1Token}`)
          .send({ tickets: invalidTickets });

        expect(res.statusCode).toBe(400);
      }

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(eventsRes.body[0].seatsAvailable).toBe(10);
    });

    it('should reject booking an event whose date has already passed', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 1 });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('should allow admin to add seats to an event', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 25 });

      expect(res.statusCode).toBe(200);
      expect(res.body.seatsAvailable).toBe(35);
    });

    it('should forbid regular user from adding seats (403)', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ seats: 25 });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    let bookingId;

    beforeEach(async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${user1Token}`)
        .send({ tickets: 4 });
      bookingId = bookRes.body._id;
    });

    it('should return only the logged-in user bookings on GET /api/bookings/me', async () => {
      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1Token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].tickets).toBe(4);
    });

    it('should prevent another user from cancelling someone else booking (403)', async () => {
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user2Token}`);

      expect(res.statusCode).toBe(403);
    });

    it('should cancel booking, restore seats, and reject double cancellation', async () => {
      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);

      expect(cancelRes.statusCode).toBe(200);
      expect(cancelRes.body.status).toBe('cancelled');

      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${user1Token}`);
      expect(eventsRes.body[0].seatsAvailable).toBe(10);

      const secondCancel = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${user1Token}`);
      expect(secondCancel.statusCode).toBe(400);
    });
  });
});
