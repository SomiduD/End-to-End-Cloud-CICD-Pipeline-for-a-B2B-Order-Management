'use strict';

const express = require('express');
const db = require('../db/postgres');
const rabbitmq = require('../queue/rabbitmq');

const router = express.Router();

const VALID_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    const params = [];
    let sql = 'SELECT * FROM orders';

    if (status) {
      const normalized = String(status).toUpperCase();
      if (!VALID_STATUSES.includes(normalized)) {
        return res.status(400).json({ error: `Invalid status. Allowed: ${VALID_STATUSES.join(', ')}` });
      }
      params.push(normalized);
      sql += ' WHERE status = $1';
    }

    sql += ' ORDER BY created_at DESC LIMIT 100';
    const result = await db.query(sql, params);
    return res.status(200).json({ count: result.rows.length, orders: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    const result = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { orderNumber, customerName, customerEmail, sku, quantity, unitPrice } = req.body || {};

    if (!customerName || !customerEmail || !sku || !quantity || unitPrice === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: customerName, customerEmail, sku, quantity, unitPrice'
      });
    }

    const parsedQty = Number(quantity);
    const parsedPrice = Number(unitPrice);
    if (!Number.isInteger(parsedQty) || parsedQty <= 0 || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        error: 'quantity must be a positive integer and unitPrice must be a non-negative number'
      });
    }

    const generatedOrderNumber =
      orderNumber || `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await db.query(
      `INSERT INTO orders (order_number, customer_name, customer_email, sku, quantity, unit_price)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [generatedOrderNumber, customerName, customerEmail, sku, parsedQty, parsedPrice]
    );

    const createdOrder = result.rows[0];
    await rabbitmq.publishOrderEvent('order.created', createdOrder);

    return res.status(201).json(createdOrder);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Order with this orderNumber already exists' });
    }
    return next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const status = String(req.body?.status || '').toUpperCase();

    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid order ID' });
    }
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Allowed: ${VALID_STATUSES.join(', ')}` });
    }

    const result = await db.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const updatedOrder = result.rows[0];
    await rabbitmq.publishOrderEvent('order.status_updated', updatedOrder);

    return res.status(200).json(updatedOrder);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
