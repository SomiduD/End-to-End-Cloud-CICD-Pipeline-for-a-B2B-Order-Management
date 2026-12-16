'use strict';

const request = require('supertest');

jest.mock('../src/db/postgres', () => ({
  query: jest.fn(),
  checkHealth: jest.fn(),
  close: jest.fn()
}));

jest.mock('../src/queue/rabbitmq', () => ({
  publishOrderEvent: jest.fn(),
  checkHealth: jest.fn(),
  close: jest.fn()
}));

const createApp = require('../src/app');

describe('Prometheus Metrics Endpoint', () => {
  const app = createApp();

  test('GET /metrics returns 200 OK with Prometheus text exposition format', async () => {
    await request(app).get('/health');

    const res = await request(app).get('/metrics');

    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/plain/);
    expect(res.text).toContain('b2b_oms_http_requests_total');
    expect(res.text).toContain('b2b_oms_http_request_duration_seconds');
    expect(res.text).toContain('b2b_oms_http_errors_total');
  });
});
