#!/bin/bash
set -e

echo "🚀 Deploying COMBAT..."

# Build images
echo "📦 Building Docker images..."
docker build -t combat-api:latest apps/api/
docker build -t combat-web-user:latest apps/web-user/
docker build -t combat-web-admin:latest apps/web-admin/

# Run migrations
echo "🗄️ Running database migrations..."
docker run --rm --env-file .env combat-api:latest npx prisma migrate deploy

# Deploy with docker compose
echo "🔄 Starting services..."
docker compose -f infra/docker/production.yml up -d

echo "✅ Deployment complete!"
