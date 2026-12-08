output "ec2_instance_id" {
  description = "ID of the staging EC2 instance."
  value       = aws_instance.staging.id
}

output "ec2_public_ip" {
  description = "Public IP address of the staging EC2 instance."
  value       = aws_instance.staging.public_ip
}

output "ecr_repository_url" {
  description = "URL of the Amazon ECR repository."
  value       = aws_ecr_repository.app.repository_url
}

output "ecr_repository_arn" {
  description = "ARN of the Amazon ECR repository."
  value       = aws_ecr_repository.app.arn
}
