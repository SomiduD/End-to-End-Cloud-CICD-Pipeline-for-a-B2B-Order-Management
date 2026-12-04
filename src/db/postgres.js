'use strict';

const { Pool } = require('pg');
const config = require('../config');

const pool = new Pool({
  host: config.postgres.host,
  port: config.postgres.port,
  database: config.postgres.database,
  user: config.postgres.user,
  password: config.postgres.password,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 3000
});

pool.on('error', (err) => {
  console.error('[postgres] Unexpected idle client error:', err.message);
});

async function query(text, params) {
  return pool.query(text, params);
}

async function checkHealth() {
  try {
    await pool.query('SELECT 1');
    return { status: 'up' };
  } catch (err) {
    return { status: 'down', error: err.message };
  }
}

async function close() {
  await pool.end();
}

module.exports = {
  pool,
  query,
  checkHealth,
  close
};
