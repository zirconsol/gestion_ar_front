#!/bin/bash

# Production build script

echo "🏗️  Building PVC Production Manager for production..."

# Run type check
echo "🔍 Running type check..."
npm run type-check

if [ $? -ne 0 ]; then
    echo "❌ Type check failed. Please fix TypeScript errors."
    exit 1
fi

# Run linting
echo "🧹 Running linter..."
npm run lint

if [ $? -ne 0 ]; then
    echo "❌ Linting failed. Please fix linting errors."
    exit 1
fi

# Build the application
echo "📦 Building application..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo "Run 'npm start' to start the production server"
else
    echo "❌ Build failed!"
    exit 1
fi
