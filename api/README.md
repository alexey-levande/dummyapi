# Video Processing & Webcam Management API

A comprehensive REST API for managing online webcams, processing video streams, and recording video content. The API is built with Express.js and managed by Nginx as a reverse proxy.

## Features

- **Webcam Management**: Register, configure, connect, and disconnect online webcams
- **Stream Management**: Start, pause, resume, and monitor live video streams
- **Recording**: Record streams, manage recordings, and download in multiple formats
- **Video Processing**: Transcode, compress, and convert video formats
- **Analytics**: Perform motion detection, object detection, face recognition, and activity monitoring
- **Authentication**: Token-based authentication (all endpoints except `/health` require authorization)

## Security

- All endpoints require bearer token authentication except `/health`
- Expected token header: `Authorization: Bearer valid-token`
- Returns `401 Unauthorized` for missing or invalid tokens

## Project Structure

```
.
├── server.js              # Main Express application
├── nginx.conf             # Nginx reverse proxy configuration
├── Dockerfile             # Docker container configuration
├── docker-compose.yml     # Docker Compose for local development
├── package.json           # Node dependencies
├── swagger.yaml           # OpenAPI specification
├── .env.example           # Example environment variables
└── README.md             # This file
```

## Quick Start

### Using Docker Compose - Development

```bash
# Install dependencies
npm install

# Start services
docker-compose up --build

# API will be available at http://localhost
# Nginx will proxy requests to the Express server on port 3000
```

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# API will be available at http://localhost:3000
```

### Production Deployment

For production deployment to `data01.al64.abrdns.com`, see the comprehensive production guides:

- **Quick Start:** [`PRODUCTION_README.md`](PRODUCTION_README.md) - 5-minute setup overview
- **Full Guide:** [`PRODUCTION_DEPLOYMENT.md`](PRODUCTION_DEPLOYMENT.md) - Detailed procedures
- **Configuration:** [`ENVIRONMENT_SETUP.md`](ENVIRONMENT_SETUP.md) - Environment variables and secrets
- **Security:** [`SECURITY_CHECKLIST.md`](SECURITY_CHECKLIST.md) - Security requirements
- **Checklist:** [`DEPLOYMENT_CHECKLIST.md`](DEPLOYMENT_CHECKLIST.md) - Pre/post deployment
- **Operations:** [`OPERATIONS.md`](OPERATIONS.md) - Daily/weekly/monthly tasks
- **Index:** [`PRODUCTION_DEPLOYMENT_INDEX.md`](PRODUCTION_DEPLOYMENT_INDEX.md) - Complete reference

**3-Step Deployment:**

```bash
# 1. Setup SSL Certificates
./setup-ssl.sh

# 2. Configure Environment
nano .env.production

# 3. Deploy
docker-compose -f docker-compose.production.yml up -d

# Verify
curl -k https://data01.al64.abrdns.com/v1/health
```

## API Endpoints

### Health Check (Public)
```bash
GET /v1/health
```

### Webcams
```bash
GET    /v1/webcams                      # List all webcams
POST   /v1/webcams                      # Create new webcam
GET    /v1/webcams/{webcamId}           # Get webcam details
PATCH  /v1/webcams/{webcamId}           # Update webcam
DELETE /v1/webcams/{webcamId}           # Delete webcam
POST   /v1/webcams/{webcamId}/connect   # Connect to webcam
POST   /v1/webcams/{webcamId}/disconnect # Disconnect from webcam
```

### Streams
```bash
GET    /v1/streams                      # List active streams
POST   /v1/streams                      # Start new stream
GET    /v1/streams/{streamId}           # Get stream details
DELETE /v1/streams/{streamId}           # Stop stream
POST   /v1/streams/{streamId}/pause     # Pause stream
POST   /v1/streams/{streamId}/resume    # Resume stream
GET    /v1/streams/{streamId}/stats     # Get stream statistics
```

### Recordings
```bash
GET    /v1/recordings                           # List recordings
POST   /v1/recordings                           # Start recording
GET    /v1/recordings/{recordingId}             # Get recording details
DELETE /v1/recordings/{recordingId}             # Delete recording
POST   /v1/recordings/{recordingId}/stop        # Stop recording
GET    /v1/recordings/{recordingId}/download    # Download recording
GET    /v1/recordings/{recordingId}/thumbnail   # Get thumbnail
```

### Processing
```bash
GET    /v1/processing/jobs                      # List processing jobs
POST   /v1/processing/jobs                      # Create processing job
GET    /v1/processing/jobs/{jobId}              # Get job details
DELETE /v1/processing/jobs/{jobId}              # Cancel job
GET    /v1/processing/jobs/{jobId}/result       # Get job results
POST   /v1/processing/analytics                 # Create analytics job
GET    /v1/processing/analytics/{analyticsId}/results # Get analytics results
```

## Example Requests

### Get Health Status (No Auth Required)
```bash
curl http://localhost/v1/health
```

### Create a Webcam (Requires Auth)
```bash
curl -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Front Door Camera",
    "url": "rtsp://192.168.1.100:554/stream",
    "type": "rtsp",
    "location": "Front Entrance"
  }'
```

### List Webcams (Requires Auth)
```bash
curl http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token"
```

### Start a Stream (Requires Auth)
```bash
curl -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "webcamId": "uuid-here",
    "format": "hls",
    "bitrate": 2500
  }'
```

### Record a Stream (Requires Auth)
```bash
curl -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "streamId": "uuid-here",
    "format": "mp4",
    "quality": "high"
  }'
```

## Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
NODE_ENV=production
PORT=3000
API_BASE_URL=http://localhost
```

### Nginx Configuration

The `nginx.conf` includes:
- Reverse proxy to Express backend
- Large file upload support (10GB max)
- Video streaming optimization (no buffering)
- Gzip compression for JSON responses
- Request/response timeout handling (600s)
- SSL/TLS support (requires certificates in `ssl/` directory)

## Authentication

All endpoints except `/v1/health` require a bearer token in the Authorization header:

```
Authorization: Bearer valid-token
```

Returns:
- `200/201/204`: Success (authenticated)
- `401`: Unauthorized (no token or invalid token)

## Data Storage

The API uses in-memory storage for demonstration purposes. In production, you should:

1. Replace in-memory Maps with a database (PostgreSQL, MongoDB, etc.)
2. Implement proper video streaming/storage (S3, local disk, etc.)
3. Add proper error logging and monitoring
4. Implement JWT token validation
5. Add rate limiting
6. Implement proper validation and sanitization

## Performance Notes

- Nginx is configured for large file uploads (10GB)
- Video download endpoints use unbuffered streaming
- Connection timeouts are set to 600s for video operations
- Compression is enabled for JSON responses only

## Troubleshooting

### API not responding
```bash
# Check if containers are running
docker-compose ps

# View logs
docker-compose logs -f api
docker-compose logs -f nginx
```

### Connection refused
- Ensure ports 80 and 3000 are not in use
- Check firewall settings
- Verify Docker is running

### Large file timeouts
- Increase proxy timeouts in `nginx.conf`
- Check disk space
- Monitor network bandwidth

## API Documentation

Full API documentation is available in `swagger.yaml` compatible with:
- Swagger UI: https://swagger.io/tools/swagger-ui/
- OpenAPI Inspector: https://swagger.io/tools/swagger-inspector/

## License

MIT

## Support

For issues or questions, refer to the OpenAPI specification in `swagger.yaml` or check the API source code in `server.js`.
