#!/bin/bash

# AI Startup - Interactive Development Setup Script
# This script sets up your local and cloud environment for development

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Banner
echo -e "${CYAN}"
cat << "EOF"
   ___    ____   _____ __             __
  /   |  /  _/  / ___// /_____ ______/ /___  ______
 / /| |  / /    \__ \/ __/ __ `/ ___/ __/ / / / __ \
/ ___ |_/ /    ___/ / /_/ /_/ / /  / /_/ /_/ / /_/ /
/_/  |_/___/   /____/\__/\__,_/_/   \__/\__,_/ .___/
                                            /_/
        Developer Installation & Setup Script
EOF
echo -e "${NC}"

echo -e "${GREEN}Welcome! This script will help you set up AI Startup for development.${NC}"
echo ""

# Function to prompt for input with default value
prompt_with_default() {
    local prompt="$1"
    local default="$2"
    local var_name="$3"

    if [ -n "$default" ]; then
        read -p "$(echo -e ${YELLOW}$prompt [${default}]: ${NC})" input
        eval "$var_name=\"${input:-$default}\""
    else
        read -p "$(echo -e ${YELLOW}$prompt: ${NC})" input
        eval "$var_name=\"$input\""
    fi
}

# Function to prompt for password
prompt_password() {
    local prompt="$1"
    local var_name="$2"

    read -s -p "$(echo -e ${YELLOW}$prompt: ${NC})" input
    echo ""
    eval "$var_name=\"$input\""
}

# Function to check command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"
echo ""

MISSING_DEPS=()

if ! command_exists node; then
    MISSING_DEPS+=("Node.js 18+")
fi

if ! command_exists npm; then
    MISSING_DEPS+=("npm")
fi

if ! command_exists docker; then
    MISSING_DEPS+=("Docker")
fi

if ! command_exists docker-compose; then
    MISSING_DEPS+=("Docker Compose")
fi

if ! command_exists git; then
    MISSING_DEPS+=("Git")
fi

if [ ${#MISSING_DEPS[@]} -ne 0 ]; then
    echo -e "${RED}❌ Missing dependencies:${NC}"
    printf '%s\n' "${MISSING_DEPS[@]}"
    echo ""
    echo "Please install the missing dependencies and run this script again."
    exit 1
fi

echo -e "${GREEN}✅ All prerequisites installed${NC}"
echo ""

# Setup type selection
echo -e "${BLUE}What would you like to set up?${NC}"
echo "1) Local development only (Docker Compose)"
echo "2) AWS deployment setup"
echo "3) Complete setup (Local + AWS + GitHub)"
echo ""
prompt_with_default "Select option" "1" SETUP_TYPE

# Local Development Setup
if [[ "$SETUP_TYPE" =~ ^[1-3]$ ]]; then
    echo ""
    echo -e "${BLUE}=== Local Development Setup ===${NC}"
    echo ""

    # Backend Environment
    echo -e "${CYAN}Backend Configuration${NC}"
    prompt_with_default "Database name" "ai_startup" DB_NAME
    prompt_with_default "Database user" "ai_startup_user" DB_USER
    prompt_password "Database password" DB_PASSWORD

    # Generate JWT secret if not provided
    JWT_SECRET=$(openssl rand -base64 32 2>/dev/null || echo "change-this-jwt-secret-$(date +%s)")

    echo ""
    prompt_with_default "Anthropic API Key (get from console.anthropic.com)" "" ANTHROPIC_API_KEY

    # Create backend .env
    cat > backend/.env << EOF
# Application
NODE_ENV=development
PORT=3001
API_VERSION=v1

# Database
DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=7d

# Anthropic AI
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}

# AWS (for local development, can be left empty)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
S3_BUCKET=

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
EOF

    echo -e "${GREEN}✅ Created backend/.env${NC}"

    # Frontend Environment
    echo ""
    echo -e "${CYAN}Frontend Configuration${NC}"

    cat > frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
EOF

    echo -e "${GREEN}✅ Created frontend/.env.local${NC}"

    # Update docker-compose.yml with custom values
    sed -i.bak "s/POSTGRES_USER: ai_startup_user/POSTGRES_USER: ${DB_USER}/" docker-compose.yml
    sed -i.bak "s/POSTGRES_PASSWORD: ai_startup_password/POSTGRES_PASSWORD: ${DB_PASSWORD}/" docker-compose.yml
    sed -i.bak "s/POSTGRES_DB: ai_startup/POSTGRES_DB: ${DB_NAME}/" docker-compose.yml
    rm -f docker-compose.yml.bak

    echo -e "${GREEN}✅ Updated docker-compose.yml${NC}"
fi

# AWS Setup
if [[ "$SETUP_TYPE" =~ ^[2-3]$ ]]; then
    echo ""
    echo -e "${BLUE}=== AWS Deployment Setup ===${NC}"
    echo ""

    if ! command_exists aws; then
        echo -e "${YELLOW}AWS CLI not found. Please install it: https://aws.amazon.com/cli/${NC}"
        echo "Skipping AWS setup..."
    else
        echo -e "${CYAN}AWS Configuration${NC}"

        # List available AWS profiles
        if [ -f ~/.aws/credentials ]; then
            echo "Available AWS profiles:"
            grep '^\[' ~/.aws/credentials | sed 's/\[//g' | sed 's/\]//g' | nl
            echo ""
        fi

        prompt_with_default "AWS Profile for Development" "default" AWS_PROFILE_DEV
        prompt_with_default "AWS Profile for Staging" "default" AWS_PROFILE_STAGING
        prompt_with_default "AWS Profile for Production" "default" AWS_PROFILE_PROD

        prompt_with_default "AWS Region" "us-east-1" AWS_REGION

        # Terraform variables
        echo ""
        echo -e "${CYAN}Terraform Configuration${NC}"

        prompt_with_default "Project name" "ai-startup" PROJECT_NAME
        prompt_with_default "Database username" "ai_startup_admin" TF_DB_USER
        prompt_password "Database password (production)" TF_DB_PASSWORD

        if [ -z "$JWT_SECRET" ]; then
            JWT_SECRET=$(openssl rand -base64 32)
        fi

        # Create Terraform tfvars for each environment
        for env in dev staging prod; do
            cat > infrastructure/terraform/terraform.${env}.tfvars << EOF
aws_region         = "${AWS_REGION}"
environment        = "${env}"
project_name       = "${PROJECT_NAME}"
vpc_cidr           = "10.${env/dev/0}${env/staging/1}${env/prod/2}.0.0/16"
availability_zones = ["${AWS_REGION}a", "${AWS_REGION}b"]

# Database
db_name           = "${DB_NAME}_${env}"
db_username       = "${TF_DB_USER}"
db_password       = "${TF_DB_PASSWORD}"
db_instance_class = "$([ "$env" = "prod" ] && echo "db.t3.small" || echo "db.t3.micro")"

# Redis
redis_node_type = "$([ "$env" = "prod" ] && echo "cache.t3.small" || echo "cache.t3.micro")"

# Application Secrets
jwt_secret        = "${JWT_SECRET}"
anthropic_api_key = "${ANTHROPIC_API_KEY}"

# Domain
domain_name = ""
EOF
            echo -e "${GREEN}✅ Created terraform.${env}.tfvars${NC}"
        done

        # Create AWS profile configuration
        cat > .aws-profiles << EOF
# AWS Profiles Configuration
export AWS_PROFILE_DEV="${AWS_PROFILE_DEV}"
export AWS_PROFILE_STAGING="${AWS_PROFILE_STAGING}"
export AWS_PROFILE_PROD="${AWS_PROFILE_PROD}"
export AWS_REGION="${AWS_REGION}"
EOF
        echo -e "${GREEN}✅ Created .aws-profiles${NC}"
    fi
fi

# GitHub Setup
if [[ "$SETUP_TYPE" == "3" ]]; then
    echo ""
    echo -e "${BLUE}=== GitHub Setup ===${NC}"
    echo ""

    if ! command_exists gh; then
        echo -e "${YELLOW}GitHub CLI not found. Install it to automatically set up GitHub secrets: https://cli.github.com/${NC}"
        echo ""
        echo "Manual setup required:"
        echo "Go to GitHub repository Settings → Secrets and variables → Actions"
        echo ""
        echo "Add these secrets:"
        echo "  AWS_ACCESS_KEY_ID (for each environment)"
        echo "  AWS_SECRET_ACCESS_KEY (for each environment)"
        echo "  TF_VAR_DB_USERNAME=${TF_DB_USER}"
        echo "  TF_VAR_DB_PASSWORD=<your-password>"
        echo "  TF_VAR_JWT_SECRET=${JWT_SECRET}"
        echo "  TF_VAR_ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}"
    else
        echo "Setting up GitHub repository secrets..."
        echo ""

        # Check if we're in a git repository
        if ! git remote get-url origin &>/dev/null; then
            echo -e "${YELLOW}Not in a git repository or no remote found. Skipping GitHub secrets setup.${NC}"
        else
            read -p "$(echo -e ${YELLOW}Set up GitHub secrets automatically? (y/n): ${NC})" setup_gh

            if [[ "$setup_gh" =~ ^[Yy]$ ]]; then
                # Development secrets
                echo "Enter AWS credentials for DEVELOPMENT:"
                prompt_with_default "AWS Access Key ID (dev)" "" AWS_ACCESS_KEY_DEV
                prompt_password "AWS Secret Access Key (dev)" AWS_SECRET_KEY_DEV

                # Staging secrets
                echo ""
                echo "Enter AWS credentials for STAGING:"
                prompt_with_default "AWS Access Key ID (staging)" "" AWS_ACCESS_KEY_STAGING
                prompt_password "AWS Secret Access Key (staging)" AWS_SECRET_KEY_STAGING

                # Production secrets
                echo ""
                echo "Enter AWS credentials for PRODUCTION:"
                prompt_with_default "AWS Access Key ID (prod)" "" AWS_ACCESS_KEY_PROD
                prompt_password "AWS Secret Access Key (prod)" AWS_SECRET_KEY_PROD

                # Set GitHub secrets
                gh secret set AWS_ACCESS_KEY_ID_DEV --body "$AWS_ACCESS_KEY_DEV" 2>/dev/null || echo "Failed to set AWS_ACCESS_KEY_ID_DEV"
                gh secret set AWS_SECRET_ACCESS_KEY_DEV --body "$AWS_SECRET_KEY_DEV" 2>/dev/null || echo "Failed to set AWS_SECRET_ACCESS_KEY_DEV"

                gh secret set AWS_ACCESS_KEY_ID_STAGING --body "$AWS_ACCESS_KEY_STAGING" 2>/dev/null || echo "Failed to set AWS_ACCESS_KEY_ID_STAGING"
                gh secret set AWS_SECRET_ACCESS_KEY_STAGING --body "$AWS_SECRET_KEY_STAGING" 2>/dev/null || echo "Failed to set AWS_SECRET_ACCESS_KEY_STAGING"

                gh secret set AWS_ACCESS_KEY_ID_PROD --body "$AWS_ACCESS_KEY_PROD" 2>/dev/null || echo "Failed to set AWS_ACCESS_KEY_ID_PROD"
                gh secret set AWS_SECRET_ACCESS_KEY_PROD --body "$AWS_SECRET_KEY_PROD" 2>/dev/null || echo "Failed to set AWS_SECRET_ACCESS_KEY_PROD"

                gh secret set TF_VAR_DB_USERNAME --body "$TF_DB_USER" 2>/dev/null
                gh secret set TF_VAR_DB_PASSWORD --body "$TF_DB_PASSWORD" 2>/dev/null
                gh secret set TF_VAR_JWT_SECRET --body "$JWT_SECRET" 2>/dev/null
                gh secret set TF_VAR_ANTHROPIC_API_KEY --body "$ANTHROPIC_API_KEY" 2>/dev/null

                echo -e "${GREEN}✅ GitHub secrets configured${NC}"
            fi
        fi
    fi
fi

# Install dependencies
echo ""
read -p "$(echo -e ${YELLOW}Install npm dependencies? (y/n): ${NC})" install_deps

if [[ "$install_deps" =~ ^[Yy]$ ]]; then
    echo ""
    echo -e "${BLUE}Installing backend dependencies...${NC}"
    cd backend && npm install && cd ..
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"

    echo ""
    echo -e "${BLUE}Installing frontend dependencies...${NC}"
    cd frontend && npm install && cd ..
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
fi

# Start local environment
if [[ "$SETUP_TYPE" =~ ^[1-3]$ ]]; then
    echo ""
    read -p "$(echo -e ${YELLOW}Start local development environment now? (y/n): ${NC})" start_local

    if [[ "$start_local" =~ ^[Yy]$ ]]; then
        echo ""
        echo -e "${BLUE}Starting Docker Compose...${NC}"
        docker-compose up -d

        echo ""
        echo "Waiting for services to start..."
        sleep 5

        # Run migrations
        echo ""
        echo -e "${BLUE}Running database migrations...${NC}"
        cd backend
        npx prisma generate
        npx prisma migrate dev --name init || echo -e "${YELLOW}Migrations may need manual intervention${NC}"
        cd ..

        echo -e "${GREEN}✅ Local environment started${NC}"
    fi
fi

# Summary
echo ""
echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║              Setup Complete! 🎉                            ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""

if [[ "$SETUP_TYPE" =~ ^[1-3]$ ]]; then
    echo -e "${GREEN}Local Development:${NC}"
    echo -e "  Frontend:  ${BLUE}http://localhost:3000${NC}"
    echo -e "  Backend:   ${BLUE}http://localhost:3001${NC}"
    echo -e "  Health:    ${BLUE}http://localhost:3001/health${NC}"
    echo ""
    echo -e "${YELLOW}Useful Commands:${NC}"
    echo -e "  Start:     ${CYAN}docker-compose up -d${NC}"
    echo -e "  Stop:      ${CYAN}docker-compose down${NC}"
    echo -e "  Logs:      ${CYAN}docker-compose logs -f${NC}"
    echo -e "  Clean:     ${CYAN}docker-compose down -v${NC}"
    echo ""
fi

if [[ "$SETUP_TYPE" =~ ^[2-3]$ ]]; then
    echo -e "${GREEN}AWS Deployment:${NC}"
    echo -e "  Deploy:    ${CYAN}cd infrastructure/terraform && terraform init && terraform apply -var-file=terraform.dev.tfvars${NC}"
    echo -e "  Destroy:   ${CYAN}terraform destroy -var-file=terraform.dev.tfvars${NC}"
    echo ""
fi

echo -e "${YELLOW}Documentation:${NC}"
echo -e "  Getting Started:  ${CYAN}docs/GETTING_STARTED.md${NC}"
echo -e "  Architecture:     ${CYAN}docs/ARCHITECTURE.md${NC}"
echo -e "  Contributing:     ${CYAN}docs/CONTRIBUTING.md${NC}"
echo ""

echo -e "${GREEN}Happy coding! 🚀${NC}"
