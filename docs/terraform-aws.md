# Terraform AWS Free Tier Runbook

## Overview
The Terraform configuration in `infra/terraform/` provisions an **AWS Free Tier** staging environment in `us-east-1` (configurable):
- **VPC module** (`modules/vpc`): VPC, 2 public subnets, 2 private subnets, Internet Gateway, route tables (no paid NAT Gateway).
- **Security module** (`modules/security`): Least-privilege security groups for EC2 (HTTP/HTTPS + operator-restricted SSH) and internal PostgreSQL/RabbitMQ ports.
- **Compute module** (`modules/compute`): `t3.micro` (or `t2.micro`) Amazon Linux 2023 EC2 instance with `user_data.sh` installing Docker, Docker Compose, and lightweight `k3s`, plus an Amazon ECR repository with scan-on-push and lifecycle cleanup.

## 1. Local Validation (No AWS Credentials Required)
```bash
cd infra/terraform
terraform fmt -check -recursive
terraform init -backend=false
terraform validate
```

## 2. Configure Variables
```bash
cp terraform.tfvars.example terraform.tfvars
# Update allowed_ssh_cidr to YOUR_PUBLIC_IP/32 and optionally set ssh_key_name
```

## 3. Optional: Enable Remote State (S3 + DynamoDB)
Follow the commented instructions inside `infra/terraform/backend.tf` to create the versioned S3 bucket and DynamoDB lock table, uncomment the `backend "s3"` block, and run:
```bash
terraform init -migrate-state
```

## 4. Plan & Apply
Ensure AWS credentials are exported via `aws configure` or environment variables (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`):
```bash
terraform init
terraform plan -out=tfplan
terraform apply tfplan
```

## 5. Destroy When Finished (Avoid Ongoing Charges)
```bash
terraform destroy
```
