# End-to-End Cloud & CI/CD Pipeline for a B2B Order Management System (`b2b-oms`)

[![CI Pipeline](https://github.com/SomiduD/End-to-End-Cloud-CICD-Pipeline-for-a-B2B-Order-Management/actions/workflows/ci.yml/badge.svg)](https://github.com/SomiduD/End-to-End-Cloud-CICD-Pipeline-for-a-B2B-Order-Management/actions/workflows/ci.yml)

A production-grade DevOps showcase transforming a **B2B Order Management System** (Node.js/Express, PostgreSQL, RabbitMQ) with **Multi-Stage Docker**, **Modular AWS Free Tier Terraform**, **Declarative Jenkins CI/CD with Trivy Security Scanning**, **GitHub Actions CI**, **Kubernetes Orchestration**, and **Prometheus + Grafana Observability**.

---

## Architecture

```mermaid
flowchart LR
    GH["GitHub Repository"] --> Jenkins["Jenkins Declarative Pipeline (Groovy)"]
    Jenkins --> Test["ESLint & Jest/Supertest"]
    Test --> Build["Multi-Stage Alpine Docker Build"]
    Build --> Trivy["Trivy Container Security Scan"]
    Trivy --> ECR["AWS ECR / Docker Hub"]
    ECR --> K8s["Kubernetes (Minikube / k3s / AWS EKS)"]
    TF["Terraform IaC (AWS Free Tier)"] --> EC2["AWS VPC + EC2 Staging Host"]
    K8s --> EC2
    K8s --> Prom["Prometheus (Scrape & Alert Rules)"]
    Prom --> Graf["Grafana (Pre-Built Dashboard)"]
```

---

## Repository Structure

```text
.
├── src/                        # Express B2B OMS API, PostgreSQL pool, RabbitMQ publisher, /health & /metrics
├── db/init.sql                 # PostgreSQL schema for B2B orders
├── tests/                      # Jest & Supertest unit/API suites (health, orders, metrics)
├── Dockerfile                  # Multi-stage node:20-alpine build, non-root user, HEALTHCHECK
├── docker-compose.yml          # Local core stack (app, postgres, rabbitmq)
├── docker-compose.monitoring.yml # Prometheus + Grafana overlay
├── Jenkinsfile                 # Declarative CI/CD pipeline (lint/test -> build -> Trivy -> push -> deploy)
├── ci/                         # Staging deployment helper & Trivy ignore template
├── infra/terraform/            # Modular AWS Free Tier IaC (vpc, security, compute + ECR, S3/DynamoDB backend template)
├── k8s/                        # Kubernetes manifests (Namespace, ConfigMap, Secret template, Postgres StatefulSet, RabbitMQ, App + HPA, Ingress)
├── monitoring/                 # Prometheus scrape/alert rules & auto-provisioned Grafana dashboard
└── docs/                       # Step-by-step operational runbooks
```

---

## Quickstart Runbooks

| Workflow | Command / Guide |
|---|---|
| **Local Docker + Monitoring** | `docker compose -f docker-compose.yml -f docker-compose.monitoring.yml up -d --build` — see [docs/local-docker.md](docs/local-docker.md) |
| **Terraform (AWS Free Tier)** | `cd infra/terraform && terraform init -backend=false && terraform validate` — see [docs/terraform-aws.md](docs/terraform-aws.md) |
| **Kubernetes (Minikube / k3s / EKS)** | `kubectl apply -f k8s/namespace.yaml && kubectl apply -f k8s/secret.yaml && kubectl apply -k k8s/` — see [docs/kubernetes-deploy.md](docs/kubernetes-deploy.md) |
| **Jenkins CI/CD Setup** | Configure plugins & credentials IDs — see [docs/jenkins-setup.md](docs/jenkins-setup.md) |

---

## Key Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/health` | `GET` | Liveness & service metadata (`?deep=true` checks PostgreSQL & RabbitMQ) |
| `/metrics` | `GET` | Prometheus text exposition (`b2b_oms_http_requests_total`, latency histogram, 5xx errors, Node.js runtime metrics) |
| `/api/orders` | `GET`, `POST` | List or create B2B orders (publishes `order.created` to RabbitMQ) |
| `/api/orders/:id` | `GET` | Fetch order by ID |
| `/api/orders/:id/status` | `PATCH` | Update order status (publishes `order.status_updated` to RabbitMQ) |

---

## Release Phases & Git Tags

1. **`v1.0-phase1-docker`** — Base `b2b-oms` Node.js/Express API, PostgreSQL schema, RabbitMQ publisher, Jest/Supertest suite, multi-stage Alpine `Dockerfile` (non-root + `HEALTHCHECK`), and `docker-compose.yml`.
2. **`v2.0-phase2-terraform`** — Modular AWS Free Tier Terraform (`vpc`, `security`, `compute` with Docker/k3s `user_data.sh` & ECR, S3/DynamoDB backend template).
3. **`v3.0-phase3-jenkins`** — Declarative Groovy `Jenkinsfile` (Checkout, Lint/Test, Docker build, Trivy scan, ECR/Docker Hub push, Staging deploy, post-build cleanup).
4. **`v4.0-phase4-kubernetes`** — Production-style Kubernetes manifests (`Namespace`, `ConfigMap`, `Secret` template, Postgres `StatefulSet` + PVC, RabbitMQ, App `Deployment` + probes + `HPA`, `Ingress`, `Kustomization`).
5. **`v5.0-phase5-observability`** — `prom-client` `/metrics` middleware, Prometheus scrape & alert rules (`HighErrorRate`, `InstanceDown`, `HighP95Latency`), auto-provisioned Grafana dashboard, and `docker-compose.monitoring.yml`.
6. **`v6.0-phase6-docs-release`** — Architecture diagram, operational runbooks, full verification, and GitHub release.
7. **`v7.0-phase7-github-actions-ci`** — GitHub Actions CI pipeline (lint/test, multi-stage Docker build & smoke test, Trivy scan, Terraform fmt/validate, Kubernetes `kubeconform` validation), Dependabot, PR template, and live CI status badge.

---

## Security & Free Tier Notes
- **Zero hardcoded secrets**: Use `.env` (from `.env.example`), `k8s/secret.yaml` (from `k8s/secret.example.yaml`), `terraform.tfvars` (from `terraform.tfvars.example`), and Jenkins Credentials.
- **AWS Free Tier**: Terraform enforces `t3.micro` or `t2.micro`, omits paid NAT Gateways, and sets an ECR lifecycle policy retaining the last 10 images.
