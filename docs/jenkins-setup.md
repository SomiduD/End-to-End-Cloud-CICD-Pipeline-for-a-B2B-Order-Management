# Jenkins CI/CD Pipeline Setup Runbook

## 1. Required Jenkins Plugins
Install the following plugins via **Manage Jenkins -> Plugins**:
- Pipeline (`workflow-aggregator`)
- Git (`git`)
- Docker Pipeline (`docker-workflow`)
- AWS Credentials (`aws-credentials`)
- SSH Agent (`ssh-agent`) — required if deploying via `DEPLOY_TARGET=compose`
- JUnit (`junit`)
- Workspace Cleanup (`ws-cleanup`)
- Timestamper (`timestamper`)

## 2. Required Tools on the Jenkins Agent
Ensure the build agent has:
- Node.js 20+ & `npm`
- Docker CLI with access to the Docker daemon
- Trivy CLI (`trivy`)
- AWS CLI v2 (`aws`) — for ECR push
- `kubectl` — for Kubernetes staging deployment

## 3. Configure Jenkins Credentials
Add these credentials under **Manage Jenkins -> Credentials** (never hardcode secrets in `Jenkinsfile`):

| Credential ID | Type | Used When |
|---|---|---|
| `aws-ecr-credentials` | AWS Credentials | `REGISTRY_TYPE=ecr` |
| `dockerhub-credentials` | Username with password | `REGISTRY_TYPE=dockerhub` |
| `staging-kubeconfig` | Secret file | `DEPLOY_TARGET=k8s` |
| `staging-ec2-ssh-key` | SSH Username with private key | `DEPLOY_TARGET=compose` |
| `staging-ec2-host` | Secret text (EC2 public IP/DNS) | `DEPLOY_TARGET=compose` |

## 4. Create the Pipeline Job
1. Create a **Multibranch Pipeline** or **Pipeline** job pointing to this GitHub repository.
2. Set Script Path to `Jenkinsfile`.
3. Configure a GitHub webhook (`https://<jenkins-host>/github-webhook/`) for automatic builds on push.
