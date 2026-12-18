# Local Docker & Observability Runbook

## Prerequisites
- Docker Desktop (or Docker Engine + Compose v2 plugin)
- Node.js 20+ (optional, for running `npm test` locally)

## 1. Configure Environment
```bash
cp .env.example .env
# Edit .env with your local passwords if desired
```

## 2. Run the Core Stack (App + PostgreSQL + RabbitMQ)
```bash
docker compose up -d --build
```

Verify the services:
```bash
curl http://localhost:3000/health
curl http://localhost:3000/health?deep=true
curl http://localhost:3000/metrics
```

Create a sample B2B order:
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Acme Logistics",
    "customerEmail": "procurement@acme.example",
    "sku": "PALLET-A1",
    "quantity": 10,
    "unitPrice": 125.50
  }'
```

## 3. Run with Full Monitoring Stack (Prometheus + Grafana)
```bash
docker compose -f docker-compose.yml -f docker-compose.monitoring.yml up -d --build
```

| Service | URL | Notes |
|---|---|---|
| B2B OMS API | `http://localhost:3000` | `/health`, `/metrics`, `/api/orders` |
| RabbitMQ Management | `http://localhost:15672` | Uses `RABBITMQ_USER` / `RABBITMQ_PASSWORD` |
| Prometheus | `http://localhost:9090` | Targets & alert rules preloaded |
| Grafana | `http://localhost:3001` | Uses `GRAFANA_ADMIN_USER` / `GRAFANA_ADMIN_PASSWORD`; dashboard auto-provisioned under **B2B OMS** |

## 4. Tear Down
```bash
docker compose -f docker-compose.yml -f docker-compose.monitoring.yml down -v
```
