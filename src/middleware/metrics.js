'use strict';

const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({
  register,
  prefix: 'b2b_oms_'
});

const httpRequestsTotal = new client.Counter({
  name: 'b2b_oms_http_requests_total',
  help: 'Total number of HTTP requests handled by b2b-oms',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestDurationSeconds = new client.Histogram({
  name: 'b2b_oms_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [register]
});

const httpErrorsTotal = new client.Counter({
  name: 'b2b_oms_http_errors_total',
  help: 'Total number of HTTP 5xx error responses',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') {
    return next();
  }

  const endTimer = httpRequestDurationSeconds.startTimer();

  res.on('finish', () => {
    const route = req.route ? `${req.baseUrl}${req.route.path}` : req.path;
    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode)
    };

    httpRequestsTotal.inc(labels);
    endTimer(labels);

    if (res.statusCode >= 500) {
      httpErrorsTotal.inc(labels);
    }
  });

  return next();
}

async function metricsHandler(req, res) {
  res.set('Content-Type', register.contentType);
  res.status(200).send(await register.metrics());
}

module.exports = {
  register,
  metricsMiddleware,
  metricsHandler
};
