# Getting Started

This guide will help you set up and run the AI Startup platform locally.

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- Docker and Docker Compose (optional, for containerized development)
- AWS Account (for deployment)
- Anthropic API Key

## Quick Start with Docker Compose

The fastest way to get started is using Docker Compose:

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-startup.git
cd ai-startup

# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:3001
```

## Manual Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your configuration
nano .env

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

The backend API will be available at `http://localhost:3001`.

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local
nano .env.local

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`.

### 3. Database Setup

If not using Docker, set up PostgreSQL manually:

```bash
# Create database
createdb ai_startup

# Create user
psql -c "CREATE USER ai_startup_user WITH PASSWORD 'your_password';"

# Grant privileges
psql -c "GRANT ALL PRIVILEGES ON DATABASE ai_startup TO ai_startup_user;"
```

### 4. Redis Setup

If not using Docker:

```bash
# Install Redis (macOS)
brew install redis

# Start Redis
redis-server

# Or use systemd (Linux)
sudo systemctl start redis
```

## Configuration

### Backend Environment Variables

```env
NODE_ENV=development
PORT=3001

DATABASE_URL=postgresql://ai_startup_user:password@localhost:5432/ai_startup
REDIS_URL=redis://localhost:6379

JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

ANTHROPIC_API_KEY=your-anthropic-api-key

AWS_REGION=us-east-1
S3_BUCKET=ai-startup-documents

CORS_ORIGIN=http://localhost:3000
```

### Frontend Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## First Steps

1. **Create an Account**: Navigate to `http://localhost:3000/register`
2. **Create a Company**: Click "Create Your First Company"
3. **Explore Ideas**: Use the AI to explore and validate your startup idea
4. **Build Your Business Plan**: Let the AI help you create a comprehensive plan
5. **Manage Cap Table**: Track equity and investors
6. **Plan Your Exit**: Strategize your path to acquisition or IPO

## Development Workflow

### Running Tests

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Code Formatting

```bash
# Format backend code
cd backend
npm run format

# Format frontend code
cd frontend
npm run format
```

### Database Migrations

```bash
cd backend

# Create a new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations
npm run migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Prisma Studio

View and edit your database with Prisma Studio:

```bash
cd backend
npm run prisma:studio
```

Access at `http://localhost:5555`

## Troubleshooting

### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### Database Connection Issues

```bash
# Check if PostgreSQL is running
pg_isready

# Check connection
psql -U ai_startup_user -d ai_startup
```

### Redis Connection Issues

```bash
# Test Redis connection
redis-cli ping
# Should return: PONG
```

### Docker Issues

```bash
# Remove all containers and volumes
docker-compose down -v

# Rebuild containers
docker-compose build --no-cache

# Start fresh
docker-compose up -d
```

## API Documentation

Once the backend is running, you can explore the API:

- Health Check: `http://localhost:3001/health`
- API Base: `http://localhost:3001/api/v1`

### Example API Requests

```bash
# Register
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'

# Login
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## Next Steps

- Read the [Architecture Documentation](./ARCHITECTURE.md)
- Check out [Deployment Guide](../infrastructure/README.md)
- Learn about [Contributing](./CONTRIBUTING.md)

## Getting Help

- Check existing [GitHub Issues](https://github.com/yourusername/ai-startup/issues)
- Join our community discussions
- Read the [FAQ](./FAQ.md)
