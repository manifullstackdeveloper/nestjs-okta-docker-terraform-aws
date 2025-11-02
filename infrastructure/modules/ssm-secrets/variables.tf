variable "environment" {
  description = "Environment name"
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

