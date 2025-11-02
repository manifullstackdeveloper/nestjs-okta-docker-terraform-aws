# Variable definitions for Terraform configuration

variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Environment name (dev, staging, prod)"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "app_name" {
  description = "Application name"
  type        = string
  default     = "nestjs-app"
}

variable "vpc_cidr" {
  description = "CIDR block for VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "List of availability zones"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b"]
}

variable "certificate_arn" {
  description = "ACM certificate ARN for HTTPS (create in ACM or provide existing)"
  type        = string
  default     = ""
}

variable "container_image" {
  description = "Container image URI (ECR or Docker Hub)"
  type        = string
}

variable "container_port" {
  description = "Container port"
  type        = number
  default     = 3000
}

variable "container_cpu" {
  description = "CPU units for container (1024 = 1 vCPU)"
  type        = number
  default     = 512
}

variable "container_memory" {
  description = "Memory for container in MB"
  type        = number
  default     = 1024
}

variable "desired_count" {
  description = "Desired number of ECS tasks"
  type        = number
  default     = 2
}

variable "ssm_parameter_prefix" {
  description = "Prefix for SSM Parameter Store parameters"
  type        = string
  default     = "/nestjs-app"
}

variable "secrets_manager_prefix" {
  description = "Prefix for Secrets Manager secrets"
  type        = string
  default     = "nestjs-app"
}

variable "environment_variables" {
  description = "Environment variables for ECS task (non-sensitive)"
  type        = map(string)
  default     = {}
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 7
}

variable "create_ssm_secrets" {
  description = "Whether to create SSM parameters and secrets via Terraform"
  type        = bool
  default     = false
}

