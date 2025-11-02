#!/bin/bash

# Deployment script for NestJS Enterprise Backend
# This script builds and deploys the application to AWS ECS

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
AWS_REGION="${AWS_REGION:-us-east-1}"
ECR_REPOSITORY="${ECR_REPOSITORY:-nestjs-app}"
ENVIRONMENT="${ENVIRONMENT:-dev}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

echo -e "${GREEN}Starting deployment...${NC}"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if Docker is installed and running
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker is not installed. Please install it first.${NC}"
    exit 1
fi

# Get AWS account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
IMAGE_NAME="${ECR_REGISTRY}/${ECR_REPOSITORY}:${IMAGE_TAG}"

echo -e "${YELLOW}AWS Account ID: ${AWS_ACCOUNT_ID}${NC}"
echo -e "${YELLOW}ECR Registry: ${ECR_REGISTRY}${NC}"
echo -e "${YELLOW}Image: ${IMAGE_NAME}${NC}"

# Login to ECR
echo -e "${GREEN}Logging in to Amazon ECR...${NC}"
aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_REGISTRY}

# Check if ECR repository exists, create if not
echo -e "${GREEN}Checking ECR repository...${NC}"
if ! aws ecr describe-repositories --repository-names ${ECR_REPOSITORY} --region ${AWS_REGION} &> /dev/null; then
    echo -e "${YELLOW}ECR repository does not exist. Creating...${NC}"
    aws ecr create-repository --repository-name ${ECR_REPOSITORY} --region ${AWS_REGION}
fi

# Build Docker image
echo -e "${GREEN}Building Docker image...${NC}"
docker build -f docker/Dockerfile -t ${ECR_REPOSITORY}:${IMAGE_TAG} .

# Tag image for ECR
echo -e "${GREEN}Tagging image for ECR...${NC}"
docker tag ${ECR_REPOSITORY}:${IMAGE_TAG} ${IMAGE_NAME}

# Push image to ECR
echo -e "${GREEN}Pushing image to ECR...${NC}"
docker push ${IMAGE_NAME}

# Update ECS service (if using Terraform, this is handled automatically)
echo -e "${GREEN}Deployment complete!${NC}"
echo -e "${YELLOW}Image URI: ${IMAGE_NAME}${NC}"
echo -e "${YELLOW}Update your ECS task definition with the new image URI, or use Terraform to apply changes.${NC}"

