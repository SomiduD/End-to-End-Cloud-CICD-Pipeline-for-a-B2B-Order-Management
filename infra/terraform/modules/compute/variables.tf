variable "project_name" {
  description = "Project name prefix."
  type        = string
}

variable "environment" {
  description = "Environment name."
  type        = string
}

variable "subnet_id" {
  description = "Public subnet ID for the staging EC2 instance."
  type        = string
}

variable "security_group_id" {
  description = "Security group ID attached to the EC2 instance."
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type (Free Tier: t3.micro or t2.micro)."
  type        = string
}

variable "ssh_key_name" {
  description = "Optional EC2 key pair name."
  type        = string
  default     = null
}

variable "enable_k3s" {
  description = "Install lightweight k3s in addition to Docker."
  type        = bool
  default     = true
}

variable "ecr_repository_name" {
  description = "Amazon ECR repository name."
  type        = string
}
