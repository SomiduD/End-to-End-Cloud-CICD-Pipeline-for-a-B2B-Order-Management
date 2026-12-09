output "vpc_id" {
  description = "VPC ID."
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs."
  value       = module.vpc.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs."
  value       = module.vpc.private_subnet_ids
}

output "app_security_group_id" {
  description = "Application/EC2 security group ID."
  value       = module.security.app_security_group_id
}

output "staging_ec2_instance_id" {
  description = "Staging EC2 instance ID."
  value       = module.compute.ec2_instance_id
}

output "staging_ec2_public_ip" {
  description = "Staging EC2 public IP."
  value       = module.compute.ec2_public_ip
}

output "ecr_repository_url" {
  description = "Amazon ECR repository URL for pushing b2b-oms images."
  value       = module.compute.ecr_repository_url
}
