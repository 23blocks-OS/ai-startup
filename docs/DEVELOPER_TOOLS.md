# Developer Tools

This document describes the developer tools and automation provided in this project.

## Interactive Installation Script

The installation script (`scripts/install.sh`) provides an interactive setup experience for developers.

### Features

- **Interactive Setup:** Prompts for all necessary configuration
- **Multiple Setup Modes:**
  - Local development only (Docker Compose)
  - AWS deployment setup
  - Complete setup (Local + AWS + GitHub)
- **Automatic Configuration:**
  - Creates `.env` files for backend and frontend
  - Generates secure JWT secrets
  - Updates Docker Compose with your settings
  - Creates Terraform variable files for each environment
  - Sets up AWS profile configurations
  - Configures GitHub secrets (with gh CLI)
- **Dependency Checking:** Verifies all prerequisites are installed
- **Optional Steps:** Choose what to install and configure

### Usage

```bash
# Run the interactive installer
./scripts/install.sh

# Follow the prompts:
# - Select setup type (1-3)
# - Enter configuration values
# - Installer creates all necessary files
```

### What It Configures

#### Local Development
- Backend `.env` with database, Redis, JWT, and Anthropic settings
- Frontend `.env.local` with API URLs
- Docker Compose credentials
- Optionally installs npm dependencies
- Optionally starts local environment

#### AWS Deployment
- Terraform variable files for dev, staging, and prod
- AWS profile configuration
- Region and resource settings
- Database and cache instance sizing per environment

#### GitHub Integration
- Automatically sets GitHub secrets using `gh` CLI
- Configures per-environment AWS credentials
- Sets up application secrets (DB, JWT, Anthropic)

## Branch-Based CI/CD Workflows

The project includes three environment-specific deployment workflows:

### Development Environment (`deploy-development.yml`)

**Triggers:**
- Push to `development` or `develop` branch
- Manual workflow dispatch

**Pipeline:**
1. Build backend Docker image
2. Push to ECR (ai-startup-backend-dev)
3. Update ECS service (auto-deployment)
4. Build frontend with Next.js
5. Deploy to S3 (ai-startup-frontend-dev)
6. Invalidate CloudFront cache
7. Send deployment notification

**Features:**
- Auto-creates ECR repository if needed
- Multiple image tags (commit SHA, latest, dev-latest)
- Service stability check
- Deployment summary in GitHub

### Staging Environment (`deploy-staging.yml`)

**Triggers:**
- Push to `staging` branch
- Manual workflow dispatch

**Pipeline:**
1. Build and push backend to ECR
2. Deploy to ECS staging cluster
3. Build and deploy frontend to staging S3
4. Run smoke tests
5. Verify backend health endpoint
6. Report deployment status

**Features:**
- Smoke tests after deployment
- Health check with retries
- Longer timeout for stability verification

### Production Environment (`deploy-production.yml`)

**Triggers:**
- Push to `main` or `master` branch (excluding docs)
- Manual workflow dispatch (requires "DEPLOY" confirmation)

**Pipeline:**
1. **Confirmation Check:** Manual deploys require typing "DEPLOY"
2. **Build and Test:** Full test suite on backend and frontend
3. **Backend Deployment:**
   - Build production image
   - Push with multiple tags including timestamp
   - Backup current task definition
   - Gradual rollout to ECS
   - Wait for service stability (15 min timeout)
   - Create git deployment tag
4. **Frontend Deployment:**
   - Build with production optimizations
   - Deploy to S3 with cache optimization
   - Invalidate CloudFront
5. **Smoke Tests:** Comprehensive production health checks
6. **Notification:** Deployment summary

**Safety Features:**
- Manual confirmation required for workflow_dispatch
- Full test suite runs before deploy
- Task definition backup
- Extended stability wait time
- Health checks with 10 retries
- Automatic git tagging
- Deployment summary report

## ECR Image Management

Each environment has its own ECR repository:
- `ai-startup-backend-dev`
- `ai-startup-backend-staging`
- `ai-startup-backend-prod`

**Image Tags:**
- `<commit-sha>`: Specific commit version
- `latest`: Latest image (any environment)
- `<env>-latest`: Latest for specific environment (e.g., `dev-latest`)
- `v<timestamp>`: Production timestamp tags (prod only)

## GitHub Secrets Configuration

### Required Secrets

The workflows expect these GitHub secrets:

#### Development
- `AWS_ACCESS_KEY_ID_DEV`
- `AWS_SECRET_ACCESS_KEY_DEV`

#### Staging
- `AWS_ACCESS_KEY_ID_STAGING`
- `AWS_SECRET_ACCESS_KEY_STAGING`

#### Production
- `AWS_ACCESS_KEY_ID_PROD`
- `AWS_SECRET_ACCESS_KEY_PROD`

#### Shared
- `TF_VAR_DB_USERNAME`
- `TF_VAR_DB_PASSWORD`
- `TF_VAR_JWT_SECRET`
- `TF_VAR_ANTHROPIC_API_KEY`

### Setting Secrets

#### Option 1: Using the Installer Script
```bash
./scripts/install.sh
# Select option 3 (Complete setup)
# Follow prompts to configure GitHub secrets
```

#### Option 2: Using GitHub CLI
```bash
gh secret set AWS_ACCESS_KEY_ID_DEV
gh secret set AWS_SECRET_ACCESS_KEY_DEV
# etc.
```

#### Option 3: GitHub Web UI
1. Go to repository Settings → Secrets and variables → Actions
2. Click "New repository secret"
3. Add each secret

## Claude Project Context

The `.claude/` directory contains context files for AI agents:

### `project-context.md`
Comprehensive project overview including:
- Technology stack
- Architecture
- Database schema
- API endpoints
- Design decisions
- Development workflow
- Known issues and TODOs
- Troubleshooting guide

### `instructions.md`
Specific instructions for AI agents:
- Quick start guide
- Common tasks with code examples
- Code style guidelines
- Testing approach
- Deployment checklist
- Security reminders
- Priority order for tasks
- Common pitfalls

### Usage

These files help AI agents (Claude, GPT, etc.):
1. Understand the project quickly
2. Maintain consistency with existing code
3. Follow established patterns
4. Make informed decisions
5. Contribute effectively

## Environment Management

### Local Development
```bash
# Quick setup
./scripts/install.sh

# Or manual
docker-compose up -d
```

### Development Environment (AWS)
```bash
# Deploy infrastructure
cd infrastructure/terraform
terraform init
terraform apply -var-file=terraform.dev.tfvars

# Deploy application (automatic on git push)
git push origin development
```

### Staging Environment (AWS)
```bash
# Deploy infrastructure
terraform apply -var-file=terraform.staging.tfvars

# Deploy application
git push origin staging
```

### Production Environment (AWS)
```bash
# Deploy infrastructure
terraform apply -var-file=terraform.prod.tfvars

# Deploy application (requires confirmation)
git push origin main

# Or manual with confirmation
gh workflow run deploy-production.yml -f confirm=DEPLOY
```

## Monitoring Deployments

### View Workflow Status
```bash
# List recent workflow runs
gh run list

# View specific run
gh run view <run-id>

# Watch run in real-time
gh run watch
```

### Check Deployment
```bash
# Backend health
curl http://<alb-dns>/health

# Frontend
curl https://<cloudfront-domain>

# ECS service status
aws ecs describe-services \
  --cluster ai-startup-cluster-prod \
  --services ai-startup-backend-prod
```

### View Logs
```bash
# CloudWatch logs
aws logs tail /ecs/ai-startup-backend-prod --follow

# Docker Compose logs
docker-compose logs -f
```

## Rollback Procedures

### Backend Rollback
```bash
# List recent images
aws ecr describe-images \
  --repository-name ai-startup-backend-prod \
  --query 'sort_by(imageDetails,& imagePushedAt)[-5:]'

# Update ECS to specific image
aws ecs update-service \
  --cluster ai-startup-cluster-prod \
  --service ai-startup-backend-prod \
  --task-definition <task-definition-arn>
```

### Frontend Rollback
```bash
# List S3 versions
aws s3api list-object-versions \
  --bucket ai-startup-frontend-prod

# Restore specific version
aws s3api copy-object \
  --bucket ai-startup-frontend-prod \
  --copy-source ai-startup-frontend-prod/index.html?versionId=<version-id> \
  --key index.html

# Invalidate CloudFront
aws cloudfront create-invalidation \
  --distribution-id <distribution-id> \
  --paths "/*"
```

### Infrastructure Rollback
```bash
# Revert to previous Terraform state
cd infrastructure/terraform
terraform state pull > backup.tfstate
terraform apply -var-file=terraform.<env>.tfvars -target=<resource>
```

## Best Practices

### Before Deploying
1. Test locally with Docker Compose
2. Run linters and type checks
3. Review changed files
4. Check for secrets in code
5. Update relevant documentation

### During Deployment
1. Monitor workflow execution
2. Check health endpoints immediately
3. Watch CloudWatch metrics
4. Review application logs

### After Deployment
1. Verify functionality manually
2. Check error rates in monitoring
3. Review performance metrics
4. Test critical user flows
5. Document any issues

## Troubleshooting

### Workflow Failures

**ECR Login Failed:**
- Check AWS credentials are set correctly
- Verify IAM permissions for ECR
- Ensure AWS region matches

**ECS Update Failed:**
- Check if cluster exists: `aws ecs describe-clusters`
- Verify service is running: `aws ecs describe-services`
- Check task definition is valid
- Review CloudWatch logs for task errors

**S3 Deployment Failed:**
- Verify bucket exists and is accessible
- Check IAM permissions for S3
- Ensure region is correct

**CloudFront Invalidation Failed:**
- Verify distribution ID is correct
- Check CloudFront distribution status
- Ensure IAM permissions for CloudFront

### Installation Script Issues

**Missing Dependencies:**
- Install required tools (Docker, Node.js, etc.)
- Rerun the script

**GitHub CLI Not Working:**
- Install gh: https://cli.github.com/
- Authenticate: `gh auth login`
- Try again or set secrets manually

**AWS CLI Errors:**
- Configure AWS CLI: `aws configure`
- Set up profiles in `~/.aws/credentials`
- Verify access with: `aws sts get-caller-identity`

## Additional Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [AWS ECS Documentation](https://docs.aws.amazon.com/ecs/)
- [AWS ECR Documentation](https://docs.aws.amazon.com/ecr/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/)
