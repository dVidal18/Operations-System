#!/bin/bash

# Pixxel Operations - Deployment Script
# Usage: ./deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-staging}
VERCEL_ENV="$ENVIRONMENT"

echo "🚀 Deploying Pixxel Operations to $ENVIRONMENT..."

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Install it:"
    echo "npm i -g vercel"
    exit 1
fi

# Build check
echo "📦 Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Fix errors and try again."
    exit 1
fi

echo "✅ Build successful"

# Deployment
if [ "$ENVIRONMENT" == "production" ]; then
    echo "📤 Deploying to PRODUCTION..."
    vercel --prod
    echo "✅ Production deployment complete!"
    echo ""
    echo "📋 NEXT STEPS:"
    echo "1. Go to https://vercel.com and verify deployment"
    echo "2. In Vercel Dashboard → Settings → Environment Variables"
    echo "3. Add all required environment variables (see API_SETUP.md)"
    echo "4. Redeploy: vercel --prod"
else
    echo "📤 Deploying to STAGING..."
    vercel
    echo "✅ Staging deployment complete!"
fi

echo ""
echo "🎉 Deployment successful!"
