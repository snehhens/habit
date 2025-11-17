#!/bin/bash
# Frontend Deployment Script for VPS

echo "🚀 Starting Frontend Deployment..."

# Navigate to frontend directory
cd frontend || exit 1

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build for production
echo "🏗️  Building for production..."
npm run build

# Check if build was successful
if [ ! -d "dist" ]; then
    echo "❌ Build failed! dist folder not found."
    exit 1
fi

echo "✅ Frontend build successful!"
echo "📂 Build output is in: frontend/dist/"
echo ""
echo "Next steps:"
echo "1. Copy the 'dist' folder to your web server directory (e.g., /var/www/html/)"
echo "2. Or serve it with nginx/apache"
echo ""
echo "Example: sudo cp -r dist/* /var/www/html/"

