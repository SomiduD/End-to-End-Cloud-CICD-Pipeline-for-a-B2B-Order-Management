'use strict';

const amqp = require('amqplib');
const config = require('../config');

let connection = null;
let channel = null;

function getBrokerUrl() {
  const user = encodeURIComponent(config.rabbitmq.user);
  const pass = encodeURIComponent(config.rabbitmq.password);
  return `amqp://${user}:${pass}@${config.rabbitmq.host}:${config.rabbitmq.port}`;
}

async function connect() {
  if (channel) {
    return channel;
  }

  connection = await amqp.connect(getBrokerUrl());
  connection.on('error', (err) => {
    console.error('[rabbitmq] Connection error:', err.message);
    channel = null;
    connection = null;
  });
  connection.on('close', () => {
    channel = null;
    connection = null;
  });

  channel = await connection.createChannel();
  await channel.assertQueue(config.rabbitmq.queue, { durable: true });
  return channel;
}

async function publishOrderEvent(eventType, payload) {
  try {
    const ch = await connect();
    const message = Buffer.from(
      JSON.stringify({
        eventType,
        timestamp: new Date().toISOString(),
        payload
      })
    );
    return ch.sendToQueue(config.rabbitmq.queue, message, { persistent: true });
  } catch (err) {
    console.warn(`[rabbitmq] Failed to publish ${eventType}: ${err.message}`);
    return false;
  }
}

async function checkHealth() {
  if (channel) {
    return { status: 'up' };
  }
  try {
    await connect();
    return { status: 'up' };
  } catch (err) {
    return { status: 'down', error: err.message };
  }
}

async function close() {
  try {
    if (channel) {
      await channel.close();
    }
    if (connection) {
      await connection.close();
    }
  } finally {
    channel = null;
    connection = null;
  }
}

module.exports = {
  connect,
  publishOrderEvent,
  checkHealth,
  close
};
