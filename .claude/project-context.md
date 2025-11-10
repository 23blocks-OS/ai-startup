# AI Startup Platform - Claude Project Context

> This file provides context for AI agents (Claude, GPT, etc.) to understand and continue development of this project.

## Project Overview

**Name:** AI Startup Platform (AI Co-Founder)
**Purpose:** A comprehensive AI-powered platform that enables solo founders to explore ideas, build business plans, manage cap tables, and plan exit strategies with AI assistance.
**Target Users:** Solo founders, early-stage startups, entrepreneurs
**Vision:** Empower the first solo founder to reach unicorn status with AI as their co-founder

## Technology Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL 14 (via Prisma ORM)
- **Cache:** Redis 7
- **Authentication:** JWT with bcrypt
- **AI Integration:** Anthropic Claude API (claude-3-5-sonnet-20241022)
- **Validation:** express-validator
- **Logging:** Winston

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State Management:** Zustand
- **HTTP Client:** Axios
- **UI Components:** Headless UI, Heroicons

### Infrastructure
- **Cloud:** AWS
- **IaC:** Terraform
- **Compute:** ECS Fargate
- **Database:** RDS PostgreSQL (private subnet)
- **Cache:** ElastiCache Redis (private subnet)
- **Load Balancer:** Application Load Balancer
- **Static Hosting:** S3 + CloudFront
- **Container Registry:** ECR
- **CI/CD:** GitHub Actions

## Project Structure

```
ai-startup/
├── backend/                    # Node.js API server
│   ├── src/
│   │   ├── config/            # Database, Redis config
│   │   ├── controllers/       # Request handlers
│   │   ├── middleware/        # Auth, validation, error handling
│   │   ├── models/            # Prisma models
│   │   ├── routes/            # API routes
│   │   ├── services/          # Business logic (AI, auth)
│   │   ├── types/             # TypeScript types
│   │   └── utils/             # Logging, helpers
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   └── package.json
│
├── frontend/                   # Next.js web app
│   ├── app/                   # App Router pages
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── login/             # Login page
│   │   ├── register/          # Registration page
│   │   └── page.tsx           # Landing page
│   ├── components/            # React components
│   ├── lib/                   # API client, state management
│   └── package.json
│
├── infrastructure/             # Terraform IaC
│   └── terraform/
│       ├── vpc/               # VPC module
│       ├── rds/               # Database module
│       ├── elasticache/       # Redis module
│       ├── ecs/               # Container service
│       ├── alb/               # Load balancer
│       ├── s3/                # Frontend hosting
│       ├── iam/               # IAM roles
│       └── main.tf            # Root module
│
├── .github/workflows/          # CI/CD pipelines
│   ├── deploy-development.yml  # Dev environment
│   ├── deploy-staging.yml      # Staging environment
│   ├── deploy-production.yml   # Production environment
│   ├── backend-ci-cd.yml       # Legacy backend CI/CD
│   ├── frontend-ci-cd.yml      # Legacy frontend CI/CD
│   └── infrastructure.yml      # Infrastructure deployment
│
├── scripts/
│   ├── install.sh             # Interactive setup script
│   ├── deploy.sh              # Deployment script
│   └── local-dev.sh           # Local dev setup
│
├── docs/
│   ├── GETTING_STARTED.md     # Quick start guide
│   ├── ARCHITECTURE.md        # Architecture docs
│   └── CONTRIBUTING.md        # Contribution guide
│
└── docker-compose.yml         # Local development
```

## Core Features Implemented

### 1. Authentication & User Management
- User registration with email/password
- JWT-based authentication
- Password hashing with bcrypt
- Profile management
- Role-based access control

### 2. Company Management
- Create and manage multiple companies
- Team member management
- Company metadata (industry, stage, description)
- Member roles and permissions

### 3. AI-Powered Features
- **Idea Exploration:** Chat with AI to validate startup ideas
- **Business Plan Generation:** AI-assisted comprehensive business planning
- **Market Analysis:** AI-powered market research and insights
- **Exit Strategy Planning:** Strategic guidance for acquisitions/IPOs
- **Session Management:** Persistent AI chat sessions with context

### 4. Cap Table Management
- Track equity distribution
- Stakeholder management (founders, employees, investors)
- Funding round tracking (pre-seed, seed, Series A-D)
- Vesting schedules
- Dilution calculations

### 5. Business Planning
- Executive summary
- Problem and solution statements
- Market analysis
- Competitive landscape
- Financial projections
- Milestone tracking

### 6. Collaboration
- Note-taking and organization
- Team activity feeds
- Comment system
- Document categorization and tagging

## Database Schema

Key entities:
- **User:** Authentication and profile
- **Company:** Startup information
- **CompanyMember:** User-company relationships with roles
- **AISession:** AI chat sessions with history
- **Note:** Knowledge management
- **BusinessPlan:** Business plan data
- **CapTable:** Equity tracking
- **Stakeholder:** Equity holders
- **FundingRound:** Investment rounds
- **ExitStrategy:** Exit planning
- **Activity:** Audit trail

## API Endpoints

Base URL: `/api/v1`

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile
- `PATCH /auth/profile` - Update profile

### Companies
- `POST /companies` - Create company
- `GET /companies` - List user's companies
- `GET /companies/:id` - Get company details
- `PATCH /companies/:id` - Update company

### AI
- `POST /ai/sessions` - Create AI session
- `GET /ai/sessions/company/:companyId` - List sessions
- `GET /ai/sessions/:sessionId` - Get session
- `POST /ai/sessions/:sessionId/chat` - Chat with AI
- `POST /ai/explore-idea` - Quick idea exploration
- `POST /ai/generate-business-plan` - Generate business plan
- `POST /ai/analyze-market` - Market analysis
- `POST /ai/plan-exit-strategy` - Exit planning

### Notes
- `POST /notes` - Create note
- `GET /notes/company/:companyId` - List notes
- `PATCH /notes/:id` - Update note
- `DELETE /notes/:id` - Delete note

### Cap Tables
- `POST /cap-tables` - Create cap table
- `GET /cap-tables/company/:companyId` - Get cap table
- `POST /cap-tables/:id/stakeholders` - Add stakeholder
- `POST /cap-tables/:id/rounds` - Add funding round

### Business Plans
- `POST /business-plans` - Save business plan
- `GET /business-plans/company/:companyId` - Get business plan

### Exit Strategies
- `POST /exit-strategies` - Save exit strategy
- `GET /exit-strategies/company/:companyId` - Get exit strategy

## Key Design Decisions

### 1. Monorepo Structure
- Separate backend and frontend for clarity
- Infrastructure as code in same repo for visibility
- Shared documentation and scripts

### 2. Database Choice
- PostgreSQL for relational data, ACID compliance
- Prisma ORM for type safety and migrations
- Redis for session caching and performance

### 3. AI Integration
- Anthropic Claude for advanced reasoning
- Stateful sessions for context preservation
- Different system prompts per session type
- Message history stored in database

### 4. Infrastructure
- Multi-AZ for high availability
- Private subnets for database/cache security
- Auto-scaling ECS for cost optimization
- CloudFront for global CDN

### 5. Security
- All passwords hashed with bcrypt (12 rounds)
- JWT tokens with expiration
- CORS configured per environment
- Rate limiting on API endpoints
- Security headers via Helmet
- Private subnets for sensitive resources

## Environment Variables

### Backend (.env)
```env
NODE_ENV=development|production
PORT=3001
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=<secret>
ANTHROPIC_API_KEY=<key>
AWS_REGION=us-east-1
S3_BUCKET=<bucket>
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Terraform (terraform.tfvars)
```hcl
aws_region = "us-east-1"
environment = "dev|staging|prod"
db_username = "<username>"
db_password = "<password>"
jwt_secret = "<secret>"
anthropic_api_key = "<key>"
```

## Development Workflow

### Local Setup
```bash
# Quick start
./scripts/install.sh

# Manual start
docker-compose up -d
cd backend && npm install && npx prisma migrate dev
cd frontend && npm install && npm run dev
```

### Adding a New Feature
1. Update Prisma schema if needed: `prisma/schema.prisma`
2. Run migration: `npx prisma migrate dev --name feature_name`
3. Create/update service in `backend/src/services/`
4. Create/update controller in `backend/src/controllers/`
5. Add routes in `backend/src/routes/`
6. Update frontend API client: `frontend/lib/api.ts`
7. Create frontend components/pages
8. Test locally
9. Commit and push to feature branch
10. Create PR to development branch

### Deployment Flow
- **Development:** Push to `development` branch → Auto-deploys to dev environment
- **Staging:** Merge to `staging` branch → Auto-deploys to staging environment
- **Production:** Merge to `main` branch → Auto-deploys to production environment

## Known Issues and TODOs

### Completed
- ✅ Core backend API
- ✅ Database schema
- ✅ AI integration
- ✅ Frontend landing and auth pages
- ✅ Infrastructure as code
- ✅ CI/CD pipelines
- ✅ Docker Compose setup
- ✅ Installation script

### Pending
- ⚠️ Tests need to be written (jest configured, not implemented)
- ⚠️ Cap table UI pages not created
- ⚠️ Business plan UI pages not created
- ⚠️ Exit strategy UI pages not created
- ⚠️ AI chat interface not implemented
- ⚠️ Notes UI not created
- ⚠️ Team management UI not created
- ⚠️ Email notifications not implemented
- ⚠️ File upload functionality not added
- ⚠️ Advanced analytics not implemented

### Future Enhancements
- WebSocket support for real-time collaboration
- GraphQL API alongside REST
- Mobile apps (React Native)
- Advanced data visualization
- Integration with external tools (Slack, etc.)
- Multi-language support
- Advanced search with Elasticsearch

## Troubleshooting

### Database Issues
```bash
# Reset database
cd backend
npx prisma migrate reset

# View database
npx prisma studio
```

### Docker Issues
```bash
# Clean restart
docker-compose down -v
docker-compose up -d --build
```

### AWS Deployment Issues
```bash
# Check ECS service
aws ecs describe-services --cluster ai-startup-cluster-dev --services ai-startup-backend-dev

# Check logs
aws logs tail /ecs/ai-startup-backend-dev --follow

# Force new deployment
aws ecs update-service --cluster <cluster> --service <service> --force-new-deployment
```

## Contributing Guidelines

When resuming or contributing to this project:

1. **Read the docs:** Start with `docs/GETTING_STARTED.md`
2. **Run locally:** Use `./scripts/install.sh` for setup
3. **Follow patterns:** Match existing code structure and style
4. **Type safety:** Always use TypeScript, avoid `any`
5. **Test changes:** Ensure backend and frontend work together
6. **Document:** Update relevant docs when adding features
7. **Commit style:** Use conventional commits (feat, fix, docs, etc.)
8. **Security:** Never commit secrets, use environment variables

## Contact & Resources

- **Repository:** https://github.com/23blocks-OS/ai-startup
- **Anthropic Docs:** https://docs.anthropic.com/
- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Terraform AWS:** https://registry.terraform.io/providers/hashicorp/aws/

## AI Agent Instructions

When continuing this project:

1. **Understand the architecture** before making changes
2. **Maintain consistency** with existing patterns
3. **Prioritize security** - never compromise on auth or data protection
4. **Test thoroughly** - changes should work locally before deployment
5. **Document decisions** - update this file with significant changes
6. **Follow the roadmap** - check TODOs for guidance on what to build next
7. **Keep it simple** - favor readable code over clever solutions
8. **Think scalability** - design for growth from the start

---

**Last Updated:** 2024-01-XX
**Version:** 1.0.0
**Status:** Production-ready foundation, features in progress
