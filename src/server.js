'use strict';

const createApp = require('./app');
const config = require('./config');
const db = require('./db/postgres');
const rabbitmq = require('./queue/rabbitmq');

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[${config.appName}] listening on port ${config.port} (${config.env})`);
});

async function shutdown(signal) {
  console.log(`[${config.appName}] received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    try {
      await Promise.allSettled([db.close(), rabbitmq.close()]);
    } finally {
      process.exit(0);
    }
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
