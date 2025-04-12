#!/bin/bash

# Script to run the photo album app using docker-compose

echo "Starting Photo Album App..."
echo "This will build and start all containers (Minio, Backend, Frontend)"

# Build and start all services
docker-compose up -d --build

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 10

echo ""
echo "Photo Album App is now running!"
echo "Access the application at: http://localhost"
echo ""
echo "Minio Console: http://localhost:9001 (login with minioadmin/minioadmin)"
echo "Backend API: http://localhost:3001/api"
echo ""
echo "To stop the application, run: docker-compose down"
