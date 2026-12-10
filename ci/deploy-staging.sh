#!/usr/bin/env bash
set -euo pipefail

# Staging deployment helper invoked by Jenkinsfile.
# Supports DEPLOY_TARGET=k8s (Minikube/k3s/EKS) or DEPLOY_TARGET=compose (EC2 SSH).

DEPLOY_TARGET="${DEPLOY_TARGET:-k8s}"
IMAGE_URI="${1:?Usage: deploy-staging.sh <image-uri>}"
K8S_NAMESPACE="${K8S_NAMESPACE:-b2b-oms}"

echo "[deploy] Target=${DEPLOY_TARGET} Image=${IMAGE_URI}"

case "${DEPLOY_TARGET}" in
  k8s)
    kubectl apply -f k8s/namespace.yaml
    kubectl apply -f k8s/configmap.yaml
    kubectl apply -f k8s/postgres/
    kubectl apply -f k8s/rabbitmq/
    kubectl apply -f k8s/app/
    kubectl apply -f k8s/ingress.yaml
    kubectl -n "${K8S_NAMESPACE}" set image deployment/b2b-oms-app app="${IMAGE_URI}"
    kubectl -n "${K8S_NAMESPACE}" rollout status deployment/b2b-oms-app --timeout=180s
    ;;
  compose)
    : "${STAGING_HOST:?STAGING_HOST must be set for compose deployment}"
    : "${STAGING_USER:=ec2-user}"
    ssh -o StrictHostKeyChecking=no "${STAGING_USER}@${STAGING_HOST}" \
      "cd /opt/b2b-oms && docker pull '${IMAGE_URI}' && IMAGE_URI='${IMAGE_URI}' docker compose up -d --no-deps app"
    ;;
  *)
    echo "[deploy] Unsupported DEPLOY_TARGET: ${DEPLOY_TARGET}" >&2
    exit 1
    ;;
esac

echo "[deploy] Staging deployment succeeded."
