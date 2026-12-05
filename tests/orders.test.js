'use strict';

const request = require('supertest');

jest.mock('../src/db/postgres', () => ({
  query: jest.fn(),
  checkHealth: jest.fn(),
  close: jest.fn()
}));

jest.mock('../src/queue/rabbitmq', () => ({
  publishOrderEvent: jest.fn().mockResolvedValue(true),
  checkHealth: jest.fn(),
  close: jest.fn()
}));

const db = require('../src/db/postgres');
const rabbitmq = require('../src/queue/rabbitmq');
const createApp = require('../src/app');

describe('Orders API', () => {
  const app = createApp();

  test('GET /api/orders returns list of orders', async () => {
    db.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          order_number: 'ORD-1001',
          customer_name: 'Acme Logistics',
          customer_email: 'procurement@acme.example',
          sku: 'PALLET-A1',
          quantity: 10,
          unit_price: '125.00',
          status: 'PENDING'
        }
      ]
    });

    const res = await request(app).get('/api/orders');

    expect(res.statusCode).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.orders[0].order_number).toBe('ORD-1001');
  });

  test('POST /api/orders creates an order and publishes event', async () => {
    const mockCreated = {
      id: 2,
      order_number: 'ORD-2002',
      customer_name: 'Global Supply Co',
      customer_email: 'orders@globalsupply.example',
      sku: 'CRATE-B4',
      quantity: 25,
      unit_price: '40.00',
      status: 'PENDING'
    };
    db.query.mockResolvedValueOnce({ rows: [mockCreated] });

    const res = await request(app).post('/api/orders').send({
      orderNumber: 'ORD-2002',
      customerName: 'Global Supply Co',
      customerEmail: 'orders@globalsupply.example',
      sku: 'CRATE-B4',
      quantity: 25,
      unitPrice: 40
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.order_number).toBe('ORD-2002');
    expect(rabbitmq.publishOrderEvent).toHaveBeenCalledWith('order.created', mockCreated);
  });

  test('POST /api/orders rejects invalid payloads with 400', async () => {
    const res = await request(app).post('/api/orders').send({
      customerName: 'Incomplete Corp'
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/Missing required fields/);
  });

  test('PATCH /api/orders/:id/status updates order status', async () => {
    const mockUpdated = { id: 2, order_number: 'ORD-2002', status: 'CONFIRMED' };
    db.query.mockResolvedValueOnce({ rows: [mockUpdated] });

    const res = await request(app).patch('/api/orders/2/status').send({ status: 'CONFIRMED' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('CONFIRMED');
    expect(rabbitmq.publishOrderEvent).toHaveBeenCalledWith('order.status_updated', mockUpdated);
  });
});
