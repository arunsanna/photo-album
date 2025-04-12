#!/bin/bash

# Script to initialize Minio buckets and policies
# This will be used in the docker-compose setup

set -e

# Wait for Minio to be ready
echo "Waiting for Minio to be ready..."
until curl -s http://minio:9000/minio/health/live; do
  echo "Minio not ready yet, waiting..."
  sleep 3
done

echo "Minio is ready! Creating buckets..."

# Create buckets
mc alias set myminio http://minio:9000 minioadmin minioadmin
mc mb --ignore-existing myminio/photos
mc mb --ignore-existing myminio/thumbnails

# Set bucket policies (public read for photos)
mc policy set download myminio/photos
mc policy set download myminio/thumbnails

echo "Minio setup completed successfully!"
