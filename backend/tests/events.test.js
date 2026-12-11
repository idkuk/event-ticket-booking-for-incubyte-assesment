require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

let adminToken;
let userToken;

const futureDate = (daysAhead = 5) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString();
};

const pastDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 5);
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
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Password123!',
    role: 'admin'
  });
  adminToken = adminRes.body.token;

  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Regular User',
    email: 'user@test.com',
    password: 'Password123!',
    role: 'user'
  });
  userToken = userRes.body.token;
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Events API (/api/events)', () => {
  const sampleEvent = {
    eventCode: 'EVT-101',
    name: 'Coldplay Live',
    venue: 'DY Patil Stadium',
    category: 'concert',
    dateTime: futureDate(10),
    ticketPrice: 2500,
    seatsAvailable: 100
  };

  describe('POST /api/events (Admin only)', () => {
    it('should allow admin to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);

      expect(res.statusCode).toBe(201);
      expect(res.body.eventCode).toBe('EVT-101');
      expect(res.body.seatsAvailable).toBe(100);
    });

    it('should forbid regular user from creating an event (403)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(sampleEvent);

      expect(res.statusCode).toBe(403);
    });

    it('should reject unauthenticated requests (401)', async () => {
      const res = await request(app).post('/api/events').send(sampleEvent);
      expect(res.statusCode).toBe(401);
    });

    it('should reject duplicate eventCode with 400', async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...sampleEvent, name: 'Different Name' });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toMatch(/event code/i);
    });
  });

  describe('GET /api/events & GET /api/events/search', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-102',
          name: 'Tech Summit',
          venue: 'Jio World Centre',
          category: 'conference',
          dateTime: futureDate(20),
          ticketPrice: 1000,
          seatsAvailable: 50
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-PAST',
          name: 'Old Show',
          venue: 'NCPA',
          category: 'theatre',
          dateTime: pastDate(),
          ticketPrice: 500,
          seatsAvailable: 20
        });
    });

    it('should return only upcoming events on GET /api/events', async () => {
      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.some((e) => e.eventCode === 'EVT-PAST')).toBe(false);
    });

    it('should filter events by category, name, venue, and price range', async () => {
      const res = await request(app)
        .get('/api/events/search?category=conference&maxPrice=1500')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].eventCode).toBe('EVT-102');
    });
  });

  describe('PUT & DELETE /api/events/:id (Admin only)', () => {
    let createdEventId;

    beforeEach(async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(sampleEvent);
      createdEventId = res.body._id;
    });

    it('should allow admin to update an event', async () => {
      const res = await request(app)
        .put(`/api/events/${createdEventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 3000 });

      expect(res.statusCode).toBe(200);
      expect(res.body.ticketPrice).toBe(3000);
    });

    it('should allow admin to delete an event', async () => {
      const res = await request(app)
        .delete(`/api/events/${createdEventId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.statusCode).toBe(200);
    });
  });
});
