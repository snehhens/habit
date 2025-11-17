#!/bin/bash
# Backend Deployment Script for VPS

echo "🚀 Starting Backend Deployment..."

# Navigate to backend directory
cd backend || exit 1

# Clean and build the application
echo "📦 Building application..."
mvn clean package -DskipTests

# Check if build was successful
if [ ! -f target/*.jar ]; then
    echo "❌ Build failed! JAR file not found."
    exit 1
fi

echo "✅ Build successful!"

# Stop existing application (if running)
echo "🛑 Stopping existing application..."
pkill -f "habit-tracker-backend" || echo "No existing process found"

# Start the application with production profile
echo "▶️  Starting application with production profile..."
nohup java -jar target/habit-tracker-backend-1.0.0.jar \
    --spring.profiles.active=prod \
    > ../logs/backend.log 2>&1 &

echo "PID: $!" > ../backend.pid

echo "✅ Backend deployed successfully!"
echo "📝 Logs available at: ../logs/backend.log"
echo "🔍 Check status: tail -f ../logs/backend.log"

