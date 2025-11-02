# NestJS Enterprise Backend

Enterprise-grade NestJS backend application with Okta authentication, AWS integration, and multi-database support.

## 🚀 Features

- **NestJS Framework**: Latest version with TypeScript
- **Authentication**: Okta OAuth 2.0 / OpenID Connect integration
- **Multi-Database Support**: MongoDB (Mongoose) and PostgreSQL (TypeORM)
- **AWS Integration**: 
  - Systems Manager Parameter Store for configuration
  - Secrets Manager for sensitive data
- **Security**: 
  - JWT-based authentication
  - Helmet security headers
  - Rate limiting
  - Input validation
- **Encryption**: AES-256-GCM and RSA-2048 encryption services
- **API Documentation**: Swagger/OpenAPI 3.0
- **Logging**: Winston logger
- **Deployment**: 
  - Docker containerization
  - AWS ECS (Fargate) deployment
  - Terraform Infrastructure as Code

## 📋 Prerequisites

- Node.js 20.x or higher
- npm or yarn
- Docker and Docker Compose (for local development)
- AWS CLI configured (for deployment)
- Terraform (for infrastructure deployment)
- Okta account and application configured

## 🛠️ Local Development Setup

### 1. Clone and Install

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local with your configuration
```

### 2. Configure Environment Variables

Edit `.env.local` and set:
- Okta configuration (issuer, audience, client ID)
- Database connection strings
- Encryption keys
- AWS configuration (if using AWS for local dev)

### 3. Start Databases (Docker Compose)

```bash
# Start MongoDB and PostgreSQL
docker-compose -f docker/docker-compose.yml up -d
```

### 4. Generate Encryption Keys

```bash
# Generate AES key (256-bit)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate RSA key pair (optional)
node -e "const crypto=require('crypto'); const {publicKey, privateKey}=crypto.generateKeyPairSync('rsa', {modulusLength: 2048, publicKeyEncoding: {type: 'spki', format: 'pem'}, privateKeyEncoding: {type: 'pkcs8', format: 'pem'}}); console.log('PUBLIC:', publicKey); console.log('PRIVATE:', privateKey)"
```

Add the generated keys to `.env.local`.

### 5. Run the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The application will be available at:
- API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/api/docs`

## 📚 API Documentation

Once the application is running, access Swagger documentation at:
```
http://localhost:3000/api/docs
```

### Authentication

All endpoints (except health check) require authentication via JWT token from Okta:

1. Authenticate with Okta (outside this application)
2. Get JWT token from Okta
3. Include token in requests: `Authorization: Bearer <token>`

### Example API Calls

```bash
# Get user profile (requires authentication)
curl -X GET http://localhost:3000/api/auth/profile \
  -H "Authorization: Bearer <your-okta-jwt-token>"

# Create a user (MongoDB)
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer <your-okta-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "name": "John Doe",
    "phone": "+1234567890"
  }'

# Create a product (PostgreSQL)
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <your-okta-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 999.99,
    "sku": "LAP-001",
    "stock": 50
  }'
```

## 🐳 Docker

### Development

```bash
# Start all services (app, MongoDB, PostgreSQL)
docker-compose -f docker/docker-compose.yml up

# Build and run in development mode
docker build -f docker/Dockerfile.dev -t nestjs-app:dev .
docker run -p 3000:3000 --env-file .env.local nestjs-app:dev
```

### Production

```bash
# Build production image
docker build -f docker/Dockerfile -t nestjs-app:latest .

# Run production container
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  nestjs-app:latest
```

## ☁️ AWS Deployment

### Prerequisites

1. AWS CLI configured with appropriate credentials
2. Terraform installed
3. ECR repository created (or use the deployment script)
4. SSL certificate in ACM (for HTTPS)

### 1. Build and Push Docker Image

```bash
# Make script executable
chmod +x scripts/deploy.sh

# Deploy (builds and pushes to ECR)
./scripts/deploy.sh
```

Or manually:

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Build and tag
docker build -f docker/Dockerfile -t nestjs-app:latest .
docker tag nestjs-app:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/nestjs-app:latest

# Push
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/nestjs-app:latest
```

### 2. Set Up AWS Resources

```bash
# Make script executable
chmod +x scripts/setup-aws.sh

# Edit the script to add your parameters and secrets, then run:
./scripts/setup-aws.sh
```

Or manually create via AWS Console/CLI:
- **SSM Parameter Store**: `/nestjs-app/dev/mongodb-uri`, `/nestjs-app/dev/okta-issuer`, etc.
- **Secrets Manager**: `nestjs-app/dev/database-credentials`, `nestjs-app/dev/encryption-keys`, etc.

### 3. Deploy Infrastructure with Terraform

```bash
cd infrastructure

# Initialize Terraform
terraform init

# Review plan
terraform plan -var-file=environments/dev/terraform.tfvars

# Apply infrastructure
terraform apply -var-file=environments/dev/terraform.tfvars
```

After deployment, get the API URL:
```bash
terraform output api_url
```

### 4. Update ECS Service

When you push a new Docker image, update the ECS service:

```bash
# Force new deployment (ECS will pull latest image)
aws ecs update-service \
  --cluster nestjs-app-dev-cluster \
  --service nestjs-app-dev-service \
  --force-new-deployment \
  --region us-east-1
```

## 🏗️ Project Structure

```
e2e-dev-nestjs/
├── src/
│   ├── common/          # Shared utilities (guards, filters, interceptors, pipes)
│   ├── config/          # Configuration services (AWS SSM, Secrets Manager)
│   ├── auth/            # Authentication module (Okta)
│   ├── users/           # Users CRUD (MongoDB)
│   ├── products/        # Products CRUD (PostgreSQL)
│   ├── encryption/      # Encryption service (AES/RSA)
│   ├── database/        # Database configuration
│   ├── app.module.ts    # Root module
│   └── main.ts          # Application entry point
├── infrastructure/      # Terraform IaC
│   ├── modules/         # Terraform modules (VPC, ECS, ALB, Security)
│   └── environments/    # Environment-specific configurations
├── docker/              # Docker files
├── scripts/             # Deployment scripts
└── README.md            # This file
```

## 🔐 Security Best Practices

1. **Never commit secrets**: All secrets are stored in AWS Secrets Manager
2. **Use HTTPS**: Always use HTTPS in production
3. **Environment variables**: Only use `.env.local` for local development
4. **Encryption keys**: Generate strong keys and store in Secrets Manager
5. **IAM roles**: Use IAM roles for ECS tasks, not access keys
6. **Rate limiting**: Configured globally via ThrottlerModule
7. **Input validation**: All DTOs validated with class-validator

## 📝 Configuration

### Local Development
- Configuration loaded from `.env.local`
- AWS services disabled (set `USE_AWS_CONFIG=false`)

### Production (AWS)
- Configuration loaded from SSM Parameter Store
- Secrets loaded from Secrets Manager
- Set `USE_AWS_CONFIG=true` or `NODE_ENV=production`

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📖 API Endpoints

### Authentication
- `GET /api/auth/profile` - Get current user profile (protected)

### Users (MongoDB)
- `POST /api/users` - Create user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Products (PostgreSQL)
- `POST /api/products` - Create product
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `PATCH /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

## 🐛 Troubleshooting

### Application won't start
- Check database connections (MongoDB and PostgreSQL)
- Verify environment variables in `.env.local`
- Check Okta configuration

### AWS connection issues
- Verify AWS credentials: `aws sts get-caller-identity`
- Check IAM permissions for SSM and Secrets Manager
- Verify region configuration

### Docker issues
- Ensure Docker daemon is running
- Check port conflicts (3000, 27017, 5432)
- Review docker-compose logs

## 📄 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues and questions, please open an issue on GitHub.

