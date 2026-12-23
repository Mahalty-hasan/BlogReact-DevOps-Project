
const request = require('supertest');
const app = require('../src/server');

describe('Blog API health and monitoring endpoints', () => {
  test('GET /healthz should return 200 and status ok', async () => {
    const response = await request(app).get('/healthz');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  test('GET /metrics should return Prometheus metrics', async () => {
    const response = await request(app).get('/metrics');

    expect(response.statusCode).toBe(200);
    expect(response.text).toContain('http_request_duration_seconds');
  });

  test('Unknown routes should return 404', async () => {
    const response = await request(app).get('/unknown-route');

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual({ error: 'Route not found' });
  });
});
