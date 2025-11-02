#!/bin/bash

# AWS Setup Script
# This script helps set up AWS resources (SSM parameters and secrets) for the application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

AWS_REGION="${AWS_REGION:-us-east-1}"
ENVIRONMENT="${ENVIRONMENT:-dev}"
SSM_PREFIX="/nestjs-app/${ENVIRONMENT}"
SECRETS_PREFIX="nestjs-app/${ENVIRONMENT}"

echo -e "${GREEN}Setting up AWS resources...${NC}"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Function to create SSM parameter
create_ssm_parameter() {
    local name=$1
    local value=$2
    local type=${3:-String}
    
    echo -e "${YELLOW}Creating SSM parameter: ${SSM_PREFIX}/${name}${NC}"
    aws ssm put-parameter \
        --name "${SSM_PREFIX}/${name}" \
        --value "${value}" \
        --type "${type}" \
        --overwrite \
        --region ${AWS_REGION} || echo -e "${RED}Failed to create parameter ${name}${NC}"
}

# Function to create secret
create_secret() {
    local name=$1
    local secret_string=$2
    
    echo -e "${YELLOW}Creating secret: ${SECRETS_PREFIX}/${name}${NC}"
    aws secretsmanager create-secret \
        --name "${SECRETS_PREFIX}/${name}" \
        --secret-string "${secret_string}" \
        --region ${AWS_REGION} || \
    aws secretsmanager update-secret \
        --secret-id "${SECRETS_PREFIX}/${name}" \
        --secret-string "${secret_string}" \
        --region ${AWS_REGION} || \
    echo -e "${RED}Failed to create/update secret ${name}${NC}"
}

# Example: Create SSM parameters
echo -e "${GREEN}Creating SSM parameters...${NC}"
# Uncomment and set values as needed:
# create_ssm_parameter "mongodb-uri" "mongodb://your-mongodb-uri" "SecureString"
# create_ssm_parameter "postgres-host" "your-postgres-host"
# create_ssm_parameter "postgres-port" "5432"
# create_ssm_parameter "postgres-database" "nestjs_app"
# create_ssm_parameter "okta-issuer" "https://your-okta-domain.okta.com/oauth2/default"
# create_ssm_parameter "okta-audience" "api://default"
# create_ssm_parameter "okta-client-id" "your-client-id"
# create_ssm_parameter "swagger-enabled" "false"

# Example: Create secrets
echo -e "${GREEN}Creating secrets...${NC}"
# Uncomment and set values as needed:
# create_secret "database-credentials" '{"username":"dbuser","password":"dbpass"}'
# create_secret "encryption-keys" '{"aesKey":"your-aes-key-here","rsaPublicKey":"","rsaPrivateKey":""}'
# create_secret "okta-client-secret" '{"clientSecret":"your-client-secret"}'

echo -e "${GREEN}AWS setup complete!${NC}"
echo -e "${YELLOW}Note: Uncomment the parameter/secret creation lines above and set your values.${NC}"

