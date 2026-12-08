variable "project_name" {
  description = "Project name prefix."
  type        = string
}

variable "environment" {
  description = "Environment name."
  type        = string
}

variable "vpc_id" {
  description = "VPC ID where security groups are created."
  type        = string
}

variable "allowed_ssh_cidr" {
  description = "CIDR block allowed for SSH ingress."
  type        = string
}
