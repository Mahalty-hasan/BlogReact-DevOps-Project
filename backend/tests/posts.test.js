
jest.mock('../src/config/db', () => ({
  pool: {
    query: jest.fn(),
  },
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/server');
const { pool } = require('../src/config/db');
const { JWT_SECRET } = require('../src/middleware/auth');

describe('Blog Posts API', () => {
  let token;

  beforeAll(() => {
    token = jwt.sign(
      { id: 1, name: 'Test User', email: 'test@example.com' },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /api/posts should return published posts', async () => {
    pool.query
      .mockResolvedValueOnce([[
        {
          id: 1,
          title: 'My First Blog',
          slug: 'my-first-blog',
          author_name: 'Test User',
        },
      ]])
      .mockResolvedValueOnce([[{ total: 1 }]]);

    const response = await request(app).get('/api/posts');

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.total).toBe(1);
  });

  test('GET /api/posts/:slug should return 404 for missing post', async () => {
    pool.query.mockResolvedValueOnce([[]]);

    const response = await request(app).get('/api/posts/missing-post');

    expect(response.statusCode).toBe(404);
    expect(response.body.error).toBe('Post not found');
  });

  test('POST /api/posts should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/posts')
      .send({
        title: 'My Blog Post',
        body: 'This is a sufficiently long blog post body.',
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.error).toBe('Authentication required');
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('POST /api/posts should reject invalid post data', async () => {
    const response = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Hi',
        body: 'Too short',
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.errors.length).toBeGreaterThan(0);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('POST /api/posts should create a valid post', async () => {
    pool.query.mockResolvedValueOnce([{ insertId: 10 }]);

    const response = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'My First Blog Post',
        body: 'This is a sufficiently long blog post for testing purposes.',
        tag: 'devops',
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.id).toBe(10);
    expect(response.body.slug).toContain('my-first-blog-post');
  });
});
