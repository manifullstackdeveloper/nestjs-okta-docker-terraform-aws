# NestJS Enterprise Backend - Architecture Plan & Structure

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Folder Structure](#folder-structure)
4. [Module Architecture](#module-architecture)
5. [Dependencies](#dependencies)
6. [Security Architecture](#security-architecture)
7. [AWS Integration Architecture](#aws-integration-architecture)
8. [Infrastructure Architecture](#infrastructure-architecture)
9. [Deployment Strategy](#deployment-strategy)

---

## 🎯 Project Overview

This is an enterprise-grade NestJS backend application following clean architecture principles with:
- Modular, scalable design
- Multi-database support (MongoDB + PostgreSQL)
- AWS-native configuration and secrets management
- Containerized deployment on AWS ECS
- Production-ready security and observability

---

## 🛠️ Technology Stack

### Core Framework
- **NestJS** (v10.x) - Progressive Node.js framework
- **TypeScript** (v5.x) - Type-safe development

### Authentication & Security
- **@okta/jwt-verifier** - Okta JWT verification
- **passport** + **@nestjs/passport** - Authentication strategy
- **passport-jwt** - JWT strategy implementation
- **helmet** - Security headers
- **@nestjs/throttler** - Rate limiting
- **crypto** (Node.js built-in) - Encryption/decryption

### Database
- **Mongoose** - MongoDB ODM
- **TypeORM** or **Prisma** - PostgreSQL ORM (TypeORM recommended for NestJS)
- **@nestjs/mongoose** - NestJS MongoDB integration
- **@nestjs/typeorm** - NestJS TypeORM integration

### Validation & Serialization
- **class-validator** - DTO validation
- **class-transformer** - Object transformation

### Documentation
- **@nestjs/swagger** - OpenAPI/Swagger integration

### Logging & Monitoring
- **winston** - Logging
- **@nestjs/winston** - Winston integration for NestJS

### Configuration
- **@nestjs/config** - Configuration management
- **@aws-sdk/client-ssm** - AWS Systems Manager Parameter Store
- **@aws-sdk/client-secrets-manager** - AWS Secrets Manager

### Infrastructure
- **Docker** - Containerization
- **Terraform** - Infrastructure as Code
- **AWS ECS (Fargate)** - Container orchestration

---

## 📁 Folder Structure

```
e2e-dev-nestjs/
├── src/
│   ├── main.ts                          # Application entry point
│   ├── app.module.ts                    # Root module
│   │
│   ├── common/                          # Shared utilities and modules
│   │   ├── decorators/                  # Custom decorators
│   │   │   ├── public.decorator.ts      # Public route decorator
│   │   │   └── roles.decorator.ts       # Role-based access decorator
│   │   ├── filters/                     # Exception filters
│   │   │   └── http-exception.filter.ts # Global exception handler
│   │   ├── guards/                      # Authentication/Authorization guards
│   │   │   ├── jwt-auth.guard.ts        # JWT guard
│   │   │   └── okta.guard.ts            # Okta-specific guard
│   │   ├── interceptors/                # Request/Response interceptors
│   │   │   ├── logging.interceptor.ts   # Request logging
│   │   │   └── transform.interceptor.ts # Response transformation
│   │   ├── middleware/                  # Express middleware
│   │   │   └── rate-limit.middleware.ts # Rate limiting middleware
│   │   ├── pipes/                       # Validation pipes
│   │   │   └── validation.pipe.ts       # Global validation pipe
│   │   └── utils/                       # Utility functions
│   │       └── logger.util.ts           # Logger utility
│   │
│   ├── config/                          # Configuration modules
│   │   ├── config.module.ts             # Config module
│   │   ├── config.service.ts            # Main config service
│   │   ├── aws/
│   │   │   ├── aws-config.module.ts      # AWS config module
│   │   │   ├── ssm-parameter.service.ts  # SSM Parameter Store service
│   │   │   └── secrets-manager.service.ts # Secrets Manager service
│   │   └── interfaces/
│   │       └── config.interface.ts      # Configuration interfaces
│   │
│   ├── auth/                            # Authentication module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts           # Auth endpoints (login, profile)
│   │   ├── auth.service.ts              # Auth business logic
│   │   ├── strategies/
│   │   │   └── okta-jwt.strategy.ts     # Okta JWT strategy
│   │   └── dto/
│   │       ├── login.dto.ts
│   │       └── profile.dto.ts
│   │
│   ├── encryption/                      # Encryption/Decryption module
│   │   ├── encryption.module.ts
│   │   ├── encryption.service.ts        # AES/RSA encryption service
│   │   └── interfaces/
│   │       └── encryption.interface.ts
│   │
│   ├── users/                           # User CRUD module (MongoDB example)
│   │   ├── users.module.ts
│   │   ├── users.controller.ts          # REST endpoints
│   │   ├── users.service.ts             # Business logic
│   │   ├── entities/
│   │   │   └── user.entity.ts           # Mongoose schema
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts       # Validation DTOs
│   │   │   ├── update-user.dto.ts
│   │   │   └── user-response.dto.ts
│   │   └── repositories/
│   │       └── users.repository.ts      # Data access layer
│   │
│   ├── products/                        # Product CRUD module (PostgreSQL example)
│   │   ├── products.module.ts
│   │   ├── products.controller.ts       # REST endpoints
│   │   ├── products.service.ts          # Business logic
│   │   ├── entities/
│   │   │   └── product.entity.ts        # TypeORM entity
│   │   ├── dto/
│   │   │   ├── create-product.dto.ts
│   │   │   ├── update-product.dto.ts
│   │   │   └── product-response.dto.ts
│   │   └── repositories/
│   │       └── products.repository.ts   # Data access layer
│   │
│   └── database/                        # Database configuration
│       ├── mongo/
│       │   └── mongo.config.ts          # MongoDB connection config
│       └── postgres/
│           └── postgres.config.ts      # PostgreSQL connection config
│
├── infrastructure/                      # Infrastructure as Code (Terraform)
│   ├── main.tf                          # Root Terraform configuration
│   ├── variables.tf                     # Variable definitions
│   ├── outputs.tf                       # Output values
│   ├── terraform.tfvars.example         # Example variable values
│   ├── modules/
│   │   ├── vpc/                         # VPC module
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── ecs/                         # ECS module
│   │   │   ├── main.tf                  # ECS cluster, service, task definition
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── alb/                         # Application Load Balancer module
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   ├── security/                    # Security groups and IAM
│   │   │   ├── main.tf                  # Security groups, IAM roles/policies
│   │   │   ├── variables.tf
│   │   │   └── outputs.tf
│   │   └── ssm-secrets/                 # SSM & Secrets Manager setup
│   │       ├── main.tf                  # Parameter Store params, secrets
│   │       ├── variables.tf
│   │       └── outputs.tf
│   └── environments/
│       ├── dev/
│       │   └── terraform.tfvars         # Dev environment variables
│       └── prod/
│           └── terraform.tfvars        # Prod environment variables
│
├── docker/                              # Docker-related files
│   ├── Dockerfile                       # Production Dockerfile
│   ├── Dockerfile.dev                   # Development Dockerfile
│   └── docker-compose.yml               # Local development with Docker Compose
│
├── scripts/                             # Utility scripts
│   ├── deploy.sh                        # Deployment script
│   ├── setup-aws.sh                     # AWS setup script
│   └── test.sh                          # Test runner script
│
├── test/                                # E2E tests
│   ├── app.e2e-spec.ts
│   └── ...
│
├── .env.example                         # Example environment variables
├── .env.local                          # Local development env (gitignored)
├── .gitignore
├── nest-cli.json                        # NestJS CLI configuration
├── package.json                         # Dependencies and scripts
├── tsconfig.json                        # TypeScript configuration
├── tsconfig.build.json                  # Build configuration
├── eslintrc.js                          # ESLint configuration
├── README.md                            # Project documentation
└── ARCHITECTURE_PLAN.md                 # This file

```

---

## 🏗️ Module Architecture

### 1. **Root Module (`app.module.ts`)**
- Imports all feature modules
- Configures global modules (Config, Logger, Swagger)
- Sets up global guards, filters, interceptors, and pipes

### 2. **Config Module**
- **ConfigService**: Loads environment variables and AWS parameters
- **SSMParameterService**: Fetches parameters from AWS Parameter Store
- **SecretsManagerService**: Retrieves secrets from AWS Secrets Manager
- Supports both local (.env) and AWS-based configuration

### 3. **Auth Module**
- **Okta JWT Strategy**: Validates JWT tokens from Okta
- **AuthGuard**: Protects routes requiring authentication
- **AuthService**: Handles authentication logic and user profile retrieval
- Public decorator for open endpoints (login, health check)

### 4. **Users Module (MongoDB)**
- Demonstrates CRUD with Mongoose
- Uses repository pattern for data access
- Full DTO validation for create/update operations

### 5. **Products Module (PostgreSQL)**
- Demonstrates CRUD with TypeORM
- Uses repository pattern for data access
- Full DTO validation for create/update operations

### 6. **Encryption Module**
- **EncryptionService**: Provides AES and RSA encryption/decryption methods
- Configurable encryption keys (from AWS Secrets Manager)
- Utility functions for common encryption scenarios

---

## 📦 Dependencies

### Production Dependencies
```json
{
  "@nestjs/common": "^10.0.0",
  "@nestjs/core": "^10.0.0",
  "@nestjs/platform-express": "^10.0.0",
  "@nestjs/config": "^3.0.0",
  "@nestjs/swagger": "^7.0.0",
  "@nestjs/passport": "^10.0.0",
  "@nestjs/throttler": "^5.0.0",
  "@nestjs/mongoose": "^10.0.0",
  "@nestjs/typeorm": "^10.0.0",
  "@okta/jwt-verifier": "^3.0.0",
  "@aws-sdk/client-ssm": "^3.400.0",
  "@aws-sdk/client-secrets-manager": "^3.400.0",
  "passport": "^0.6.0",
  "passport-jwt": "^4.0.1",
  "class-validator": "^0.14.0",
  "class-transformer": "^0.5.1",
  "mongoose": "^8.0.0",
  "typeorm": "^0.3.17",
  "pg": "^8.11.0",
  "helmet": "^7.0.0",
  "winston": "^3.11.0",
  "nest-winston": "^1.9.4",
  "reflect-metadata": "^0.1.13",
  "rxjs": "^7.8.0"
}
```

### Development Dependencies
```json
{
  "@nestjs/cli": "^10.0.0",
  "@nestjs/schematics": "^10.0.0",
  "@nestjs/testing": "^10.0.0",
  "@types/express": "^4.17.17",
  "@types/node": "^20.0.0",
  "@types/passport-jwt": "^3.0.9",
  "@typescript-eslint/eslint-plugin": "^6.0.0",
  "@typescript-eslint/parser": "^6.0.0",
  "eslint": "^8.50.0",
  "typescript": "^5.2.2",
  "ts-node": "^10.9.1"
}
```

---

## 🔐 Security Architecture

### Authentication Flow
1. Client authenticates with Okta (outside application)
2. Client receives JWT token from Okta
3. Client includes JWT in `Authorization: Bearer <token>` header
4. **OktaJwtStrategy** validates token signature and claims
5. **JwtAuthGuard** extracts user info and attaches to request
6. Protected routes verify user is authenticated

### Security Layers
- **Helmet**: Security headers (XSS, HSTS, CSP, etc.)
- **Throttler**: Rate limiting per IP/endpoint
- **JWT Verification**: Token validation on every protected request
- **HTTPS Enforcement**: Redirect HTTP to HTTPS
- **Input Validation**: All DTOs validated with class-validator
- **Secrets Management**: No secrets in code, all from AWS Secrets Manager

### Encryption Service
- **AES-256-GCM**: Symmetric encryption for sensitive data
- **RSA-2048**: Asymmetric encryption for key exchange scenarios
- Keys stored in AWS Secrets Manager
- Service methods: `encrypt()`, `decrypt()`, `encryptRSA()`, `decryptRSA()`

---

## ☁️ AWS Integration Architecture

### AWS Systems Manager Parameter Store
- **Purpose**: Store non-sensitive configuration (endpoints, timeouts, feature flags)
- **Path Structure**: `/nestjs-app/{env}/{param-name}`
- **Example Params**:
  - `/nestjs-app/dev/mongodb-uri`
  - `/nestjs-app/dev/okta-issuer`
  - `/nestjs-app/dev/swagger-enabled`
- **Access**: IAM role with `ssm:GetParameter` permission

### AWS Secrets Manager
- **Purpose**: Store sensitive data (passwords, API keys, encryption keys)
- **Secret Structure**: JSON with keys
- **Example Secrets**:
  - `nestjs-app/dev/database-credentials` → `{ username, password }`
  - `nestjs-app/dev/encryption-keys` → `{ aesKey, rsaPrivateKey }`
  - `nestjs-app/dev/okta-client-secret` → `{ clientSecret }`
- **Access**: IAM role with `secretsmanager:GetSecretValue` permission

### Configuration Loading Strategy
1. **Local Development**: Load from `.env.local` file
2. **AWS (ECS)**: Load from Parameter Store and Secrets Manager
3. **Fallback**: Environment variables (for flexibility)

---

## 🏛️ Infrastructure Architecture

### Terraform Modules Breakdown

#### 1. **VPC Module**
- VPC with public/private subnets across 2-3 AZs
- Internet Gateway for public subnets
- NAT Gateway for private subnets
- Route tables and associations

#### 2. **ECS Module**
- ECS Cluster (Fargate)
- ECS Service definition
- Task Definition:
  - Container image from ECR
  - CPU/Memory allocation
  - Environment variables
  - Logging configuration (CloudWatch)
  - IAM task role assignment

#### 3. **ALB Module**
- Application Load Balancer (internet-facing or internal)
- Target Group pointing to ECS service
- Listener (HTTPS) with SSL certificate
- Health check configuration

#### 4. **Security Module**
- **Security Groups**:
  - ALB security group (allow 443 from internet)
  - ECS security group (allow from ALB only)
  - Database security groups (if RDS included)
- **IAM Roles**:
  - ECS Task Execution Role (pull images, write logs)
  - ECS Task Role (access SSM, Secrets Manager, other AWS services)

#### 5. **SSM/Secrets Module**
- Parameter Store parameters (if created via Terraform)
- Secrets Manager secrets (if created via Terraform)
- IAM policies for parameter/secret access

### AWS Resources Created
- VPC, Subnets, Internet Gateway, NAT Gateway
- ECS Cluster, Service, Task Definition
- Application Load Balancer, Target Group
- Security Groups
- IAM Roles and Policies
- CloudWatch Log Groups
- ECR Repository (for container images)

---

## 🚀 Deployment Strategy

### Local Development
1. **Prerequisites**: Node.js, Docker, Docker Compose
2. **Setup**:
   ```bash
   npm install
   cp .env.example .env.local
   # Fill in .env.local with local values
   docker-compose up -d  # Starts MongoDB and PostgreSQL
   npm run start:dev
   ```
3. **Access**: `http://localhost:3000`

### Docker Build
```bash
docker build -f docker/Dockerfile -t nestjs-app:latest .
```

### AWS Deployment (Terraform)
1. **Prerequisites**: AWS CLI configured, Terraform installed
2. **Steps**:
   ```bash
   # Build and push Docker image to ECR
   aws ecr get-login-password | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com
   docker tag nestjs-app:latest <account>.dkr.ecr.<region>.amazonaws.com/nestjs-app:latest
   docker push <account>.dkr.ecr.<region>.amazonaws.com/nestjs-app:latest
   
   # Deploy infrastructure
   cd infrastructure/environments/dev
   terraform init
   terraform plan
   terraform apply
   ```
3. **Access**: ALB DNS name from Terraform outputs

---

## 📝 Configuration Examples

### Okta Configuration
- **Issuer URL**: `https://<your-okta-domain>.okta.com/oauth2/default`
- **Audience**: Client ID from Okta application
- **Required Claims**: `sub`, `email`, `name`

### MongoDB Configuration
- **Connection URI**: From Parameter Store or `.env.local`
- **Database Name**: Configurable
- **Connection Options**: Timeout, retry logic

### PostgreSQL Configuration
- **Host, Port, Database**: From Parameter Store
- **Username, Password**: From Secrets Manager
- **SSL**: Enabled for production

### Swagger Configuration
- **Endpoint**: `/api/docs` (or `/docs`)
- **Title**: "NestJS Enterprise API"
- **Version**: "1.0"
- **Authentication**: Bearer token (JWT)

---

## ✅ Next Steps After Approval

Once you approve this plan, I will generate:

1. ✅ Complete project scaffolding with all modules
2. ✅ Configuration services (AWS SSM, Secrets Manager)
3. ✅ Authentication module with Okta integration
4. ✅ CRUD modules (Users with MongoDB, Products with PostgreSQL)
5. ✅ Encryption service implementation
6. ✅ Dockerfile and docker-compose.yml
7. ✅ Terraform infrastructure modules
8. ✅ Documentation (README with setup instructions)
9. ✅ Example environment files
10. ✅ Utility scripts for deployment

**Ready to proceed?** Please review this architecture plan and confirm if you'd like me to generate the implementation code.

