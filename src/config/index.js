'use strict';

require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  appName: process.env.APP_NAME || 'b2b-oms',
  logLevel: process.env.LOG_LEVEL || 'info',
  postgres: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    database: process.env.POSTGRES_DB || 'b2b_oms',
    user: process.env.POSTGRES_USER || 'b2b_oms_user',
    password: process.env.POSTGRES_PASSWORD || ''
  },
  rabbitmq: {
    host: process.env.RABBITMQ_HOST || 'localhost',
    port: parseInt(process.env.RABBITMQ_PORT || '5672', 10),
    user: process.env.RABBITMQ_USER || 'b2b_oms_mq',
    password: process.env.RABBITMQ_PASSWORD || '',
    queue: process.env.RABBITMQ_QUEUE || 'orders.events'
  }
};

module.exports = config;
