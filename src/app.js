'use strict';

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config');
const { metricsMiddleware, metricsHandler } = require('./middleware/metrics');
const healthRouter = require('./routes/health');
const ordersRouter = require('./routes/orders');

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  app.use(metricsMiddleware);

  if (config.env !== 'test') {
    app.use(morgan('combined'));
  }

  app.get('/', (req, res) => {
    res.status(200).json({
      service: config.appName,
      version: '1.0.0',
      endpoints: ['/health', '/metrics', '/api/orders']
    });
  });

  app.get('/metrics', metricsHandler);
  app.use('/health', healthRouter);
  app.use('/api/orders', ordersRouter);

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    if (config.env !== 'test') {
      console.error('[error]', err.message);
    }
    res.status(statusCode).json({
      error: statusCode === 500 ? 'Internal server error' : err.message
    });
  });

  return app;
}

module.exports = createApp;
