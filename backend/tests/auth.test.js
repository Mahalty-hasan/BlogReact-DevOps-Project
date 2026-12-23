
jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../src/server');
const { pool } = require('../src/config/db');

describe('Authentication API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/auth/register should reject invalid input', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A',
        email: 'invalid-email',
        password: '123',
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.errors.length).toBeGreaterThan(0);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('POST /api/auth/register should reject an existing email', async () => {
    pool.query.mockResolvedValueOnce([[{ id: 1 }]]);

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

    expect(response.statusCode).toBe(409);
    expect(response.body.error).toBe('Email already registered');
  });

  test('POST /api/auth/login should reject invalid input', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'invalid-email',
        password: '',
      });

    expect(response.statusCode).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('POST /api/auth/login should reject an unknown user', async () => {
    pool.query.mockResolvedValueOnce([[]]);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password: 'password123',
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('Invalid credentials');
  });

  test('POST /api/auth/login should return a token for valid credentials', async () => {
    const passwordHash = await bcrypt.hash('password123', 10);

    pool.query.mockResolvedValueOnce([[
      {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        password_hash: passwordHash,
      },
    ]]);

    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe('test@example.com');

   const { JWT_SECRET } = require('../src/middleware/auth');

const decoded = jwt.verify(response.body.token, JWT_SECRET);
    expect(decoded.id).toBe(1);
  });
});
