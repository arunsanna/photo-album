# Photo Album App

A fully local photo album application with Minio as the object store. This application features a modern glassmorphism UI design and is containerized for easy deployment.

## Features

- Photo upload and management
- Album creation and organization
- Photo tagging and search functionality
- Photo sharing capabilities
- Responsive glass-style UI design
- Containerized application with Docker

## Architecture

The application consists of three main components:

1. **Frontend**: React application with glassmorphism UI
2. **Backend**: Node.js/Express API server
3. **Storage**: Minio object storage

## Prerequisites

- Docker and docker-compose installed on your system

## Deployment

To deploy the application, simply run:

```bash
./run.sh
```

This script will build and start all the necessary containers using docker-compose.

## Accessing the Application

After deployment, you can access:

- **Photo Album App**: http://localhost
- **Minio Console**: http://localhost:9001 (login with minioadmin/minioadmin)
- **Backend API**: http://localhost:3001/api

## Stopping the Application

To stop the application, run:

```bash
docker-compose down
```

## Project Structure

```
photo-album-app/
├── frontend/             # React frontend application
│   ├── src/              # Source code
│   │   ├── components/   # React components
│   │   └── styles/       # CSS styles
│   ├── Dockerfile        # Frontend container configuration
│   └── package.json      # Frontend dependencies
├── backend/              # Node.js backend application
│   ├── server.js         # Express API server
│   ├── Dockerfile        # Backend container configuration
│   └── package.json      # Backend dependencies
├── docker/               # Docker configuration files
│   ├── minio-init.sh     # Minio initialization script
│   └── Dockerfile.minio-init # Minio init container
├── docker-compose.yml    # Multi-container application configuration
└── run.sh               # Deployment script
```

## Development

For development purposes, you can run each component separately:

### Frontend
```bash
cd frontend
npm install
npm start
```

### Backend
```bash
cd backend
npm install
npm run dev
```

### Minio
```bash
docker run -p 9000:9000 -p 9001:9001 minio/minio server /data --console-address ":9001"
```
