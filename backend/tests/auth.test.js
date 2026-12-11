require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, {
    family: 4,
    serverSelectionTimeoutMS: 5000
  });
});


afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Auth API (/api/auth)', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user and return 201 with a JWT token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Pushpanjali',
          email: 'user@example.com',
          password: 'Password123!',
          role: 'user'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({
        name: 'Pushpanjali',
        email: 'user@example.com',
        role: 'user'
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should reject duplicate email registration with 400', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'User One',
        email: 'dup@example.com',
        password: 'Password123!'
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'User Two',
        email: 'dup@example.com',
        password: 'Password123!'
      });

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('message');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Login User',
        email: 'login@example.com',
        password: 'Password123!',
        role: 'admin'
      });
    });

    it('should login valid user and return 200 with JWT token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'Password123!'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.role).toBe('admin');
    });

    it('should reject invalid password with 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'WrongPassword'
        });

      expect(res.statusCode).toBe(401);
    });
  });
});
