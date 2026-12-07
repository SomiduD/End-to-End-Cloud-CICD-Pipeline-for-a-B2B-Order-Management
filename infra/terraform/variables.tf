variable "aws_region" {
  description = "AWS region for deploying infrastructure (defaults to us-east-1)."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name prefix used for naming and tagging AWS resources."
  type        = string
  default     = "b2b-oms"
}

variable "environment" {
  description = "Deployment environment (e.g., staging, prod)."
  type        = string
  default     = "staging"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC."
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets."
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets."
  type        = list(string)
  default     = ["10.0.11.0/24", "10.0.12.0/24"]
}

variable "allowed_ssh_cidr" {
  description = "CIDR block allowed to SSH into the staging EC2 instance. Replace with your own IP/32."
  type        = string
  default     = "203.0.113.0/32"
}

variable "instance_type" {
  description = "AWS Free Tier EC2 instance type (t3.micro or t2.micro)."
  type        = string
  default     = "t3.micro"

  validation {
    condition     = contains(["t3.micro", "t2.micro"], var.instance_type)
    error_message = "instance_type must be t3.micro or t2.micro to stay within AWS Free Tier limits."
  }
}

variable "ssh_key_name" {
  description = "Optional existing AWS EC2 key pair name for SSH access."
  type        = string
  default     = null
}

variable "enable_k3s" {
  description = "Whether user-data should install lightweight k3s in addition to Docker & Docker Compose."
  type        = bool
  default     = true
}

variable "ecr_repository_name" {
  description = "Name of the Amazon ECR repository for b2b-oms container images."
  type        = string
  default     = "b2b-oms"
}
