#!/bin/bash

set -e

echo "🚀 AI Startup Deployment Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-dev}
AWS_REGION=${AWS_REGION:-us-east-1}
PROJECT_NAME="ai-startup"

echo -e "${YELLOW}Environment: $ENVIRONMENT${NC}"
echo -e "${YELLOW}Region: $AWS_REGION${NC}"

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check dependencies
echo ""
echo "Checking dependencies..."

if ! command_exists aws; then
    echo -e "${RED}❌ AWS CLI not found. Please install it.${NC}"
    exit 1
fi

if ! command_exists docker; then
    echo -e "${RED}❌ Docker not found. Please install it.${NC}"
    exit 1
fi

if ! command_exists terraform; then
    echo -e "${RED}❌ Terraform not found. Please install it.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ All dependencies found${NC}"

# Deploy Infrastructure
echo ""
echo "📦 Deploying Infrastructure..."
cd infrastructure/terraform

terraform init
terraform plan -var-file="${ENVIRONMENT}.tfvars"

read -p "Apply Terraform changes? (yes/no) " -n 3 -r
echo
if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    terraform apply -var-file="${ENVIRONMENT}.tfvars" -auto-approve
    echo -e "${GREEN}✅ Infrastructure deployed${NC}"
else
    echo -e "${YELLOW}⚠️  Infrastructure deployment skipped${NC}"
fi

cd ../..

# Get infrastructure outputs
echo ""
echo "Getting infrastructure information..."
ECR_REPOSITORY=$(terraform -chdir=infrastructure/terraform output -raw ecr_repository_url 2>/dev/null || echo "")
ECS_CLUSTER=$(terraform -chdir=infrastructure/terraform output -raw ecs_cluster_name 2>/dev/null || echo "${PROJECT_NAME}-cluster-${ENVIRONMENT}")
ECS_SERVICE=$(terraform -chdir=infrastructure/terraform output -raw ecs_service_name 2>/dev/null || echo "${PROJECT_NAME}-backend-${ENVIRONMENT}")
S3_BUCKET=$(terraform -chdir=infrastructure/terraform output -raw s3_bucket_name 2>/dev/null || echo "${PROJECT_NAME}-frontend-${ENVIRONMENT}")
CLOUDFRONT_ID=$(terraform -chdir=infrastructure/terraform output -raw cloudfront_distribution_id 2>/dev/null || echo "")

# Deploy Backend
echo ""
echo "🔧 Building and deploying backend..."

cd backend

# Build Docker image
echo "Building Docker image..."
docker build -t ${PROJECT_NAME}-backend:latest .

# Tag and push to ECR if available
if [ -n "$ECR_REPOSITORY" ]; then
    echo "Logging in to ECR..."
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REPOSITORY

    echo "Tagging and pushing image..."
    docker tag ${PROJECT_NAME}-backend:latest $ECR_REPOSITORY:latest
    docker tag ${PROJECT_NAME}-backend:latest $ECR_REPOSITORY:$(git rev-parse --short HEAD)
    docker push $ECR_REPOSITORY:latest
    docker push $ECR_REPOSITORY:$(git rev-parse --short HEAD)

    echo "Updating ECS service..."
    aws ecs update-service \
        --cluster $ECS_CLUSTER \
        --service $ECS_SERVICE \
        --force-new-deployment \
        --region $AWS_REGION

    echo -e "${GREEN}✅ Backend deployed${NC}"
else
    echo -e "${YELLOW}⚠️  ECR repository not found, skipping backend deployment${NC}"
fi

cd ..

# Deploy Frontend
echo ""
echo "🎨 Building and deploying frontend..."

cd frontend

# Install dependencies
echo "Installing dependencies..."
npm ci

# Build application
echo "Building application..."
NEXT_PUBLIC_API_URL=$(terraform -chdir=../infrastructure/terraform output -raw alb_dns_name 2>/dev/null || echo "http://localhost:3001")
export NEXT_PUBLIC_API_URL="https://$NEXT_PUBLIC_API_URL"
npm run build

# Deploy to S3
if [ -n "$S3_BUCKET" ]; then
    echo "Deploying to S3..."
    aws s3 sync out/ s3://$S3_BUCKET/ \
        --delete \
        --cache-control "public, max-age=31536000, immutable" \
        --exclude "*.html" \
        --exclude "*.json" \
        --region $AWS_REGION

    aws s3 sync out/ s3://$S3_BUCKET/ \
        --exclude "*" \
        --include "*.html" \
        --include "*.json" \
        --cache-control "public, max-age=0, must-revalidate" \
        --region $AWS_REGION

    # Invalidate CloudFront
    if [ -n "$CLOUDFRONT_ID" ]; then
        echo "Invalidating CloudFront cache..."
        aws cloudfront create-invalidation \
            --distribution-id $CLOUDFRONT_ID \
            --paths "/*" \
            --region $AWS_REGION
    fi

    echo -e "${GREEN}✅ Frontend deployed${NC}"
else
    echo -e "${YELLOW}⚠️  S3 bucket not found, skipping frontend deployment${NC}"
fi

cd ..

# Run database migrations
echo ""
echo "🗄️  Running database migrations..."
cd backend

# This would require a bastion host or VPN for private RDS
# For now, we'll just show the command
echo "To run migrations, execute on a host with database access:"
echo "npm run migrate:deploy"

cd ..

# Summary
echo ""
echo "================================"
echo -e "${GREEN}✅ Deployment Complete!${NC}"
echo ""
echo "Application URLs:"
if [ -n "$CLOUDFRONT_ID" ]; then
    CLOUDFRONT_URL=$(terraform -chdir=infrastructure/terraform output -raw cloudfront_domain 2>/dev/null || echo "")
    echo -e "Frontend: ${GREEN}https://$CLOUDFRONT_URL${NC}"
fi
if [ -n "$ECR_REPOSITORY" ]; then
    ALB_URL=$(terraform -chdir=infrastructure/terraform output -raw alb_dns_name 2>/dev/null || echo "")
    echo -e "Backend API: ${GREEN}http://$ALB_URL${NC}"
fi
echo ""
echo "Next steps:"
echo "1. Run database migrations"
echo "2. Verify deployment in AWS Console"
echo "3. Test the application"
echo "4. Monitor logs in CloudWatch"
