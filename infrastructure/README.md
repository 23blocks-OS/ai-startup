# Infrastructure Documentation

This directory contains the Terraform infrastructure code for deploying the AI Startup platform to AWS.

## Architecture

The infrastructure consists of:

- **VPC**: Multi-AZ VPC with public and private subnets
- **RDS**: PostgreSQL 14 database in private subnets
- **ElastiCache**: Redis cluster for caching
- **ECS Fargate**: Containerized backend API
- **Application Load Balancer**: Routes traffic to ECS tasks
- **S3 + CloudFront**: Static website hosting for frontend
- **IAM**: Roles and policies for ECS tasks

## Prerequisites

- AWS CLI configured with appropriate credentials
- Terraform >= 1.5.0
- An S3 bucket for Terraform state (recommended for production)

## Setup

### 1. Configure Terraform Backend (Recommended)

Edit `terraform/main.tf` and uncomment the backend configuration:

```hcl
backend "s3" {
  bucket = "your-terraform-state-bucket"
  key    = "ai-startup/terraform.tfstate"
  region = "us-east-1"
}
```

### 2. Create Variables File

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` with your values:

```hcl
aws_region         = "us-east-1"
environment        = "dev"
db_username        = "your_db_user"
db_password        = "your_secure_password"
jwt_secret         = "your_jwt_secret"
anthropic_api_key  = "your_anthropic_api_key"
```

### 3. Initialize Terraform

```bash
terraform init
```

### 4. Plan Infrastructure

```bash
terraform plan
```

### 5. Deploy Infrastructure

```bash
terraform apply
```

Review the plan and type `yes` to proceed.

## Deployment

### Backend Deployment

1. **Build and push Docker image**:

```bash
cd ../backend
docker build -t ai-startup-backend .
```

2. **Tag and push to ECR** (you'll need to create an ECR repository first):

```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_URL
docker tag ai-startup-backend:latest YOUR_ECR_URL/ai-startup-backend:latest
docker push YOUR_ECR_URL/ai-startup-backend:latest
```

3. **Update ECS service** (or it will auto-update if you set up CI/CD):

```bash
aws ecs update-service --cluster ai-startup-cluster-dev --service ai-startup-backend-dev --force-new-deployment
```

### Frontend Deployment

1. **Build frontend**:

```bash
cd ../frontend
npm run build
```

2. **Deploy to S3**:

```bash
aws s3 sync out/ s3://ai-startup-frontend-dev/ --delete
```

3. **Invalidate CloudFront cache**:

```bash
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

## Database Migrations

After infrastructure deployment, run database migrations:

```bash
cd backend
npm run migrate:deploy
```

## Outputs

After deployment, Terraform will output:

- `alb_dns_name`: Backend API endpoint
- `cloudfront_domain`: Frontend URL
- `rds_endpoint`: Database endpoint (sensitive)
- `redis_endpoint`: Redis endpoint (sensitive)

## Environments

You can deploy multiple environments by using different `terraform.tfvars` files:

```bash
terraform apply -var-file="dev.tfvars"
terraform apply -var-file="prod.tfvars"
```

## Security Considerations

- Database and Redis are in private subnets (not publicly accessible)
- Security groups restrict traffic to necessary ports only
- Secrets should be stored in AWS Secrets Manager or Parameter Store for production
- Enable encryption at rest for RDS and S3
- Use ACM certificates for HTTPS in production

## Cost Optimization

**Development Environment**:
- Use `db.t3.micro` for RDS
- Use `cache.t3.micro` for ElastiCache
- Single ECS task (desired_count = 1)

**Production Environment**:
- Use larger instance types
- Enable Multi-AZ for RDS
- Increase ECS desired_count for high availability
- Enable CloudFront caching

## Cleanup

To destroy all infrastructure:

```bash
terraform destroy
```

**Warning**: This will delete all resources including databases. Ensure you have backups!

## Troubleshooting

### ECS Tasks Not Starting

Check ECS task logs:
```bash
aws logs tail /ecs/ai-startup-backend-dev --follow
```

### Database Connection Issues

Ensure security groups allow traffic from ECS tasks to RDS:
```bash
aws ec2 describe-security-groups --group-ids <rds-sg-id>
```

### Frontend Not Loading

Check CloudFront distribution status:
```bash
aws cloudfront get-distribution --id <distribution-id>
```

## Support

For issues or questions, please refer to the main README or create an issue in the repository.
