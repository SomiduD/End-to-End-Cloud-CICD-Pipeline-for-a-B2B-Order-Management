output "app_security_group_id" {
  description = "Security group ID for the application/staging EC2 instance."
  value       = aws_security_group.app.id
}

output "postgres_security_group_id" {
  description = "Security group ID for internal PostgreSQL traffic."
  value       = aws_security_group.postgres.id
}

output "rabbitmq_security_group_id" {
  description = "Security group ID for internal RabbitMQ traffic."
  value       = aws_security_group.rabbitmq.id
}
