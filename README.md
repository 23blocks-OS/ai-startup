# AI Co-Founder Platform

Your AI-powered startup companion for building the next unicorn.

## Vision

AI Startup is the comprehensive platform that empowers solo founders and small teams to:
- Explore and validate ideas with AI-powered insights
- Consolidate and organize all startup knowledge
- Collaborate seamlessly with team members
- Build comprehensive business plans
- Manage cap tables and equity
- Plan exit strategies with confidence

**The tool every solo founder needs to become the first to reach unicorn status.**

## Architecture

### Tech Stack
- **Frontend**: Next.js 14 (TypeScript, Tailwind CSS)
- **Backend**: Node.js + Express (TypeScript)
- **Database**: PostgreSQL + Redis
- **AI**: Anthropic Claude API
- **Infrastructure**: AWS (ECS, RDS, S3, CloudFront)
- **IaC**: Terraform

### Project Structure
```
ai-startup/
├── frontend/           # Next.js web application
├── backend/           # Express API server
├── infrastructure/    # Terraform AWS infrastructure
├── docs/             # Documentation
└── docker/           # Docker configurations
```

## Features

### 1. Idea Exploration
- AI-powered brainstorming sessions
- Market research and validation
- Competitive analysis
- Trend identification

### 2. Knowledge Management
- Centralized note-taking
- Smart categorization
- AI-powered search and insights
- Document version control

### 3. Business Planning
- Interactive business plan builder
- Financial projections
- Market analysis templates
- Investor pitch generation

### 4. Cap Table Management
- Equity tracking
- Investor management
- Dilution calculations
- Scenario modeling

### 5. Exit Strategy Planning
- Valuation modeling
- Acquisition readiness
- IPO preparation
- Strategic planning

### 6. Team Collaboration
- Real-time collaboration
- Role-based access control
- Activity feeds
- Comments and discussions

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- AWS Account
- Anthropic API Key

### Local Development

#### Backend
```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Configure your .env.local file
npm run dev
```

### Deployment

#### Infrastructure Setup
```bash
cd infrastructure
terraform init
terraform plan
terraform apply
```

See [Infrastructure Documentation](./infrastructure/README.md) for detailed deployment instructions.

## Environment Variables

### Backend
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `ANTHROPIC_API_KEY`: Anthropic API key
- `JWT_SECRET`: Secret for JWT tokens
- `AWS_REGION`: AWS region
- `S3_BUCKET`: S3 bucket for file storage

### Frontend
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_APP_URL`: Frontend app URL

## API Documentation

API documentation is available at `/api/docs` when running the backend server.

## Contributing

This is a private project. For questions or issues, contact the development team.

## License

Proprietary - All rights reserved

## Support

For support, email: support@ai-startup.com (placeholder)
