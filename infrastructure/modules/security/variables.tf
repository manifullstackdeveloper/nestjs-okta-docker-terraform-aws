variable "environment" {
  description = "Environment name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID"
  type        = string
}

variable "app_name" {
  description = "Application name"
  type        = string
}

variable "ssm_parameter_prefix" {
  description = "Prefix for SSM Parameter Store"
  type        = string
}

variable "secrets_manager_prefix" {
  description = "Prefix for Secrets Manager"
  type        = string
}

variable "container_port" {
  description = "Container port"
  type        = number
  default     = 3000
}

