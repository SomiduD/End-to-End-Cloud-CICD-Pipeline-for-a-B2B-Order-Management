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

const db = require('../src/db/postgres');
const rabbitmq = require('../src/queue/rabbitmq');
const createApp = require('../src/app');

describe('Health Endpoint', () => {
  const app = createApp();

  test('GET /health returns 200 OK with service metadata', async () => {
    const res = await request(app).get('/health');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('b2b-oms');
    expect(typeof res.body.uptimeSeconds).toBe('number');
  });

  test('GET /health?deep=true returns 200 when dependencies are up', async () => {
    db.checkHealth.mockResolvedValueOnce({ status: 'up' });
    rabbitmq.checkHealth.mockResolvedValueOnce({ status: 'up' });

    const res = await request(app).get('/health?deep=true');

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.dependencies.postgres.status).toBe('up');
    expect(res.body.dependencies.rabbitmq.status).toBe('up');
  });

  test('GET /health?deep=true returns 503 when a dependency is down', async () => {
    db.checkHealth.mockResolvedValueOnce({ status: 'down', error: 'ECONNREFUSED' });
    rabbitmq.checkHealth.mockResolvedValueOnce({ status: 'up' });

    const res = await request(app).get('/health?deep=true');

    expect(res.statusCode).toBe(503);
    expect(res.body.status).toBe('degraded');
  });
});
