# Quick Start Guide

## Setup & Installation

### Prerequisites
- Docker & Docker Compose (or Node.js 18+)
- curl for testing APIs

### Option 1: Using Docker Compose (Recommended)

```bash
# Navigate to project directory
cd /mnt/c/al/Projects/Study/ai/dummyapi

# Build and start containers
docker-compose up --build

# Wait for services to start (about 10-15 seconds)
# You should see: "Video API server running on port 3000"
```

The API will be available at: `http://localhost`

### Option 2: Local Development

```bash
# Install dependencies
npm install

# Start the server
npm start

# Server will run on http://localhost:3000
```

## Testing the API

### 1. Health Check (Public Endpoint - No Auth)
```bash
curl http://localhost/v1/health
```

Expected Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-12-25T15:00:00.000Z",
  "uptime": 125.456
}
```

### 2. Unauthorized Access Test
```bash
curl http://localhost/v1/webcams
```

Expected Response: **401 Unauthorized**
```json
{
  "code": "UNAUTHORIZED",
  "message": "No authorization token provided"
}
```

### 3. Create a Webcam (With Valid Token)
```bash
curl -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Front Door",
    "url": "rtsp://192.168.1.100:554/stream",
    "type": "rtsp",
    "location": "Entrance"
  }'
```

Expected Response: **201 Created**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Front Door",
  "url": "rtsp://192.168.1.100:554/stream",
  "type": "rtsp",
  "location": "Entrance",
  "status": "offline",
  "resolution": {"width": 1920, "height": 1080},
  "fps": 30,
  "lastConnected": null,
  "createdAt": "2024-12-25T15:00:00.000Z",
  "updatedAt": "2024-12-25T15:00:00.000Z"
}
```

### 4. Use Automated Test Script
```bash
./test-api.sh
```

This will run comprehensive tests on all endpoints.

## Common Use Cases

### Workflow: Record a Video Stream

1. **Create a Webcam**
```bash
WEBCAM=$(curl -s -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Security Camera",
    "url": "rtsp://camera.example.com/stream",
    "type": "rtsp"
  }')
WEBCAM_ID=$(echo $WEBCAM | jq -r '.id')
echo "Created Webcam: $WEBCAM_ID"
```

2. **Connect to Webcam**
```bash
curl -X POST http://localhost/v1/webcams/$WEBCAM_ID/connect \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{"timeout": 30}'
```

3. **Start Stream**
```bash
STREAM=$(curl -s -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d "{\"webcamId\": \"$WEBCAM_ID\", \"format\": \"hls\"}")
STREAM_ID=$(echo $STREAM | jq -r '.id')
echo "Stream Started: $STREAM_ID"
```

4. **Start Recording**
```bash
RECORDING=$(curl -s -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d "{\"streamId\": \"$STREAM_ID\", \"format\": \"mp4\"}")
RECORDING_ID=$(echo $RECORDING | jq -r '.id')
echo "Recording Started: $RECORDING_ID"
```

5. **Stop Recording**
```bash
curl -X POST http://localhost/v1/recordings/$RECORDING_ID/stop \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json"
```

6. **Download Recording**
```bash
curl -X GET http://localhost/v1/recordings/$RECORDING_ID/download \
  -H "Authorization: Bearer valid-token" \
  -o recording.mp4
```

## Authentication

The API uses Bearer token authentication. The expected token is: `valid-token`

### Valid Request
```bash
curl http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token"
```

### Invalid/Missing Token (401 Response)
```bash
curl http://localhost/v1/webcams
# or
curl http://localhost/v1/webcams \
  -H "Authorization: Bearer wrong-token"
```

## Stopping Services

### Docker Compose
```bash
# Stop containers
docker-compose down

# Stop and remove volumes
docker-compose down -v

# View logs
docker-compose logs -f api
docker-compose logs -f nginx
```

### Local Development
```bash
# Press Ctrl+C in the terminal running the server
```

## Useful Commands

### View running containers
```bash
docker-compose ps
```

### View logs
```bash
docker-compose logs -f api
docker-compose logs -f nginx
```

### Rebuild containers
```bash
docker-compose down
docker-compose up --build
```

### Access container shell
```bash
docker-compose exec api /bin/sh
docker-compose exec nginx /bin/sh
```

## Ports

- **API**: http://localhost:3000 (direct access, no nginx)
- **Nginx**: http://localhost (reverse proxy to API)
- **Health Check**: http://localhost/v1/health

## Project Structure

```
dummyapi/
├── server.js              # Express application with all endpoints
├── nginx.conf             # Nginx reverse proxy configuration
├── Dockerfile             # Docker image for Node.js app
├── docker-compose.yml     # Docker Compose orchestration
├── package.json           # Node.js dependencies
├── swagger.yaml           # OpenAPI specification
├── test-api.sh            # Automated test script
├── README.md              # Full documentation
├── QUICKSTART.md          # This file
├── .env.example           # Environment variables template
└── .gitignore             # Git ignore rules
```

## Troubleshooting

### "Cannot connect to Docker daemon"
- Ensure Docker Desktop is running
- On Linux, you may need sudo or add user to docker group

### "Port 80 already in use"
- Change port mapping in docker-compose.yml
- Or kill the process: `lsof -ti:80 | xargs kill -9`

### "API not responding after docker-compose up"
- Wait 10-15 seconds for services to fully start
- Check logs: `docker-compose logs -f`
- Verify containers are running: `docker-compose ps`

### Invalid JSON response
- Ensure `-H "Content-Type: application/json"` header is set
- Check request body is valid JSON

### 401 Unauthorized errors
- Verify Authorization header format: `Bearer valid-token`
- Note: `/v1/health` doesn't require authentication

## Next Steps

1. Review `swagger.yaml` for complete API specification
2. Update authentication logic in `server.js` for production use
3. Replace in-memory storage with a database
4. Add SSL/TLS certificates in `ssl/` directory
5. Configure Nginx for your domain
6. Deploy using Docker Compose or Kubernetes

For more information, see `README.md`.
