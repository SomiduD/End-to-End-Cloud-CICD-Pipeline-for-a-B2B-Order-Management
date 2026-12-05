'use strict';

const express = require('express');
const config = require('../config');
const db = require('../db/postgres');
const rabbitmq = require('../queue/rabbitmq');

const router = express.Router();

router.get('/', async (req, res) => {
  const includeDeps = req.query.deep === 'true';

  const payload = {
    status: 'ok',
    service: config.appName,
    environment: config.env,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  };

  if (includeDeps) {
    const [postgres, mq] = await Promise.all([db.checkHealth(), rabbitmq.checkHealth()]);
    payload.dependencies = { postgres, rabbitmq: mq };

    if (postgres.status !== 'up' || mq.status !== 'up') {
      payload.status = 'degraded';
      return res.status(503).json(payload);
    }
  }

  return res.status(200).json(payload);
});

module.exports = router;
