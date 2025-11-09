#!/bin/bash

set -e

echo "🚀 AI Startup - Local Development Setup"
echo "========================================"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env files if they don't exist
echo ""
echo "Setting up environment files..."

if [ ! -f backend/.env ]; then
    echo "Creating backend/.env..."
    cp backend/.env.example backend/.env
    echo -e "${GREEN}✅ Created backend/.env${NC}"
else
    echo -e "${YELLOW}⚠️  backend/.env already exists${NC}"
fi

if [ ! -f frontend/.env.local ]; then
    echo "Creating frontend/.env.local..."
    cp frontend/.env.local.example frontend/.env.local
    echo -e "${GREEN}✅ Created frontend/.env.local${NC}"
else
    echo -e "${YELLOW}⚠️  frontend/.env.local already exists${NC}"
fi

# Start Docker Compose
echo ""
echo "Starting services with Docker Compose..."
docker-compose up -d

echo ""
echo "Waiting for services to be ready..."
sleep 5

# Check if services are running
if docker-compose ps | grep -q "Up"; then
    echo -e "${GREEN}✅ Services are running${NC}"
else
    echo "❌ Some services failed to start. Check docker-compose logs for details."
    exit 1
fi

# Run database migrations
echo ""
echo "Running database migrations..."
docker-compose exec -T backend npm run migrate || echo -e "${YELLOW}⚠️  Migrations may need to be run manually${NC}"

echo ""
echo "========================================"
echo -e "${GREEN}✅ Development environment is ready!${NC}"
echo ""
echo "Access the application:"
echo -e "  Frontend:  ${GREEN}http://localhost:3000${NC}"
echo -e "  Backend:   ${GREEN}http://localhost:3001${NC}"
echo -e "  Health:    ${GREEN}http://localhost:3001/health${NC}"
echo ""
echo "Useful commands:"
echo "  View logs:     docker-compose logs -f"
echo "  Stop services: docker-compose down"
echo "  Restart:       docker-compose restart"
echo "  Clean up:      docker-compose down -v"
echo ""
