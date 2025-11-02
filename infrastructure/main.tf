# Main Terraform configuration for NestJS Enterprise Backend
# This file orchestrates all infrastructure modules

terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Uncomment to use remote state
  # backend "s3" {
  #   bucket = "your-terraform-state-bucket"
  #   key    = "nestjs-app/terraform.tfstate"
  #   region = "us-east-1"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "nestjs-enterprise-backend"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

# VPC Module
module "vpc" {
  source = "./modules/vpc"

  environment = var.environment
  vpc_cidr    = var.vpc_cidr
  availability_zones = var.availability_zones
}

# Security Module (IAM Roles, Security Groups)
module "security" {
  source = "./modules/security"

  environment           = var.environment
  vpc_id                = module.vpc.vpc_id
  app_name              = var.app_name
  ssm_parameter_prefix  = var.ssm_parameter_prefix
  secrets_manager_prefix = var.secrets_manager_prefix
}

# ALB Module
module "alb" {
  source = "./modules/alb"

  environment     = var.environment
  vpc_id          = module.vpc.vpc_id
  public_subnets  = module.vpc.public_subnet_ids
  private_subnets = module.vpc.private_subnet_ids
  app_name        = var.app_name

  # SSL Certificate ARN (create certificate in ACM or provide existing)
  certificate_arn = var.certificate_arn

  # Security groups
  alb_security_group_id = module.security.alb_security_group_id
  app_security_group_id  = module.security.app_security_group_id
}

# ECS Module
module "ecs" {
  source = "./modules/ecs"

  environment     = var.environment
  app_name        = var.app_name
  vpc_id          = module.vpc.vpc_id
  private_subnets = module.vpc.private_subnet_ids

  # Container configuration
  container_image      = var.container_image
  container_port       = var.container_port
  container_cpu        = var.container_cpu
  container_memory     = var.container_memory
  desired_count        = var.desired_count

  # IAM Roles
  task_execution_role_arn = module.security.ecs_task_execution_role_arn
  task_role_arn          = module.security.ecs_task_role_arn

  # Security groups
  app_security_group_id = module.security.app_security_group_id

  # ALB configuration
  alb_target_group_arn = module.alb.target_group_arn

  # Environment variables (non-sensitive)
  environment_variables = var.environment_variables

  # Logging
  log_retention_days = var.log_retention_days
}

# SSM and Secrets Manager Module (optional - if creating via Terraform)
module "ssm_secrets" {
  source = "./modules/ssm-secrets"
  count  = var.create_ssm_secrets ? 1 : 0

  environment             = var.environment
  ssm_parameter_prefix    = var.ssm_parameter_prefix
  secrets_manager_prefix  = var.secrets_manager_prefix

  # Parameters and secrets (create these via AWS Console or separate Terraform)
  # This module provides the structure, you can add parameters/secrets as needed
}

