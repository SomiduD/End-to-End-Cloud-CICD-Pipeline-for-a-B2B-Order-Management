# Kubernetes Deployment Runbook (Minikube / k3s / AWS EKS)

## 1. Create Local Secrets (Never Commit `k8s/secret.yaml`)
```bash
cp k8s/secret.example.yaml k8s/secret.yaml
# Edit k8s/secret.yaml with strong PostgreSQL and RabbitMQ credentials
```

## 2. Build / Load Image (Minikube Only)
If deploying locally on Minikube without pushing to a remote registry:
```bash
minikube image build -t b2b-oms:latest .
```
On k3s or AWS EKS, push your image to AWS ECR (or Docker Hub) and update the image tag via `kubectl set image` or `kustomization.yaml`.

## 3. Deploy the Stack
```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -k k8s/
```

## 4. Verify Rollout & Health
```bash
kubectl -n b2b-oms get pods,svc,hpa,ingress
kubectl -n b2b-oms rollout status deployment/b2b-oms-app
```

Port-forward to test locally:
```bash
kubectl -n b2b-oms port-forward svc/b2b-oms-app 8080:80
curl http://localhost:8080/health
curl http://localhost:8080/metrics
```

## 5. Clean Up
```bash
kubectl delete namespace b2b-oms
```
