# API Examples - cURL Commands

This file contains ready-to-use cURL commands for testing the Video Processing & Webcam Management API.

**IMPORTANT**: Replace `http://localhost` with your actual API endpoint and `valid-token` with your actual authentication token.

## Health Check (No Authentication Required)

```bash
# Test API health
curl -X GET http://localhost/v1/health
```

## Webcam Management

### List all webcams
```bash
curl -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json"
```

### Filter webcams by status
```bash
curl -X GET "http://localhost/v1/webcams?status=online" \
  -H "Authorization: Bearer valid-token"
```

### Filter webcams by location
```bash
curl -X GET "http://localhost/v1/webcams?location=Front%20Entrance" \
  -H "Authorization: Bearer valid-token"
```

### Create a new webcam (RTSP)
```bash
curl -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Front Door Camera",
    "url": "rtsp://192.168.1.100:554/stream",
    "type": "rtsp",
    "location": "Front Entrance",
    "credentials": {
      "username": "admin",
      "password": "password123"
    }
  }'
```

### Create a new webcam (HTTP)
```bash
curl -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "HTTP Camera",
    "url": "http://192.168.1.101/video",
    "type": "http",
    "location": "Back Entrance"
  }'
```

### Create a new webcam (MJPEG)
```bash
curl -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MJPEG Camera",
    "url": "http://192.168.1.102/mjpeg",
    "type": "mjpeg",
    "location": "Parking Lot"
  }'
```

### Get webcam details
```bash
# Replace WEBCAM_ID with actual webcam ID
curl -X GET http://localhost/v1/webcams/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer valid-token"
```

### Update webcam configuration
```bash
curl -X PATCH http://localhost/v1/webcams/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Camera Name",
    "location": "New Location",
    "credentials": {
      "username": "newadmin",
      "password": "newpassword"
    }
  }'
```

### Connect to a webcam
```bash
curl -X POST http://localhost/v1/webcams/550e8400-e29b-41d4-a716-446655440000/connect \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{"timeout": 30}'
```

### Disconnect from a webcam
```bash
curl -X POST http://localhost/v1/webcams/550e8400-e29b-41d4-a716-446655440000/disconnect \
  -H "Authorization: Bearer valid-token"
```

### Delete a webcam
```bash
curl -X DELETE http://localhost/v1/webcams/550e8400-e29b-41d4-a716-446655440000 \
  -H "Authorization: Bearer valid-token"
```

## Stream Management

### List all active streams
```bash
curl -X GET http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token"
```

### Filter streams by webcam
```bash
curl -X GET "http://localhost/v1/streams?webcamId=550e8400-e29b-41d4-a716-446655440000" \
  -H "Authorization: Bearer valid-token"
```

### Filter streams by status
```bash
curl -X GET "http://localhost/v1/streams?status=active" \
  -H "Authorization: Bearer valid-token"
```

### Start a new stream (HLS)
```bash
curl -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "webcamId": "550e8400-e29b-41d4-a716-446655440000",
    "format": "hls",
    "bitrate": 2500,
    "resolution": {
      "width": 1920,
      "height": 1080
    }
  }'
```

### Start a new stream (DASH)
```bash
curl -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "webcamId": "550e8400-e29b-41d4-a716-446655440000",
    "format": "dash",
    "bitrate": 3000
  }'
```

### Start a new stream (MJPEG)
```bash
curl -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "webcamId": "550e8400-e29b-41d4-a716-446655440000",
    "format": "mjpeg",
    "bitrate": 1500
  }'
```

### Get stream details
```bash
curl -X GET http://localhost/v1/streams/550e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer valid-token"
```

### Get stream statistics
```bash
curl -X GET http://localhost/v1/streams/550e8400-e29b-41d4-a716-446655440001/stats \
  -H "Authorization: Bearer valid-token"
```

### Pause a stream
```bash
curl -X POST http://localhost/v1/streams/550e8400-e29b-41d4-a716-446655440001/pause \
  -H "Authorization: Bearer valid-token"
```

### Resume a paused stream
```bash
curl -X POST http://localhost/v1/streams/550e8400-e29b-41d4-a716-446655440001/resume \
  -H "Authorization: Bearer valid-token"
```

### Stop a stream
```bash
curl -X DELETE http://localhost/v1/streams/550e8400-e29b-41d4-a716-446655440001 \
  -H "Authorization: Bearer valid-token"
```

## Recording Management

### List all recordings
```bash
curl -X GET http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token"
```

### Filter recordings by status
```bash
curl -X GET "http://localhost/v1/recordings?status=completed" \
  -H "Authorization: Bearer valid-token"
```

### Filter recordings by date range
```bash
curl -X GET "http://localhost/v1/recordings?startDate=2024-12-25T00:00:00Z&endDate=2024-12-26T00:00:00Z" \
  -H "Authorization: Bearer valid-token"
```

### Start recording a stream (MP4)
```bash
curl -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "streamId": "550e8400-e29b-41d4-a716-446655440001",
    "format": "mp4",
    "quality": "high",
    "includeAudio": true
  }'
```

### Start recording a stream (AVI)
```bash
curl -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "streamId": "550e8400-e29b-41d4-a716-446655440001",
    "format": "avi",
    "quality": "medium"
  }'
```

### Start recording a stream (MKV)
```bash
curl -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "streamId": "550e8400-e29b-41d4-a716-446655440001",
    "format": "mkv",
    "quality": "ultra"
  }'
```

### Get recording details
```bash
curl -X GET http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002 \
  -H "Authorization: Bearer valid-token"
```

### Stop recording
```bash
curl -X POST http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002/stop \
  -H "Authorization: Bearer valid-token"
```

### Download recording (MP4)
```bash
curl -X GET "http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002/download?format=mp4" \
  -H "Authorization: Bearer valid-token" \
  -o recording.mp4
```

### Download recording (AVI)
```bash
curl -X GET "http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002/download?format=avi" \
  -H "Authorization: Bearer valid-token" \
  -o recording.avi
```

### Get recording thumbnail
```bash
curl -X GET http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002/thumbnail \
  -H "Authorization: Bearer valid-token" \
  -o thumbnail.jpg
```

### Get recording thumbnail at specific timestamp
```bash
curl -X GET "http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002/thumbnail?timestamp=2024-12-25T10:30:00Z" \
  -H "Authorization: Bearer valid-token" \
  -o thumbnail.jpg
```

### Delete recording
```bash
curl -X DELETE http://localhost/v1/recordings/550e8400-e29b-41d4-a716-446655440002 \
  -H "Authorization: Bearer valid-token"
```

## Video Processing

### List processing jobs
```bash
curl -X GET http://localhost/v1/processing/jobs \
  -H "Authorization: Bearer valid-token"
```

### Filter processing jobs by status
```bash
curl -X GET "http://localhost/v1/processing/jobs?status=completed" \
  -H "Authorization: Bearer valid-token"
```

### Create transcoding job
```bash
curl -X POST http://localhost/v1/processing/jobs \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "transcoding",
    "inputFile": "input.mp4",
    "outputFormat": "avi",
    "parameters": {
      "bitrate": "2500k",
      "codec": "mpeg4"
    }
  }'
```

### Create compression job
```bash
curl -X POST http://localhost/v1/processing/jobs \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "compression",
    "inputFile": "input.mp4",
    "outputFormat": "mp4",
    "parameters": {
      "quality": "medium",
      "targetSize": "500MB"
    }
  }'
```

### Create format conversion job
```bash
curl -X POST http://localhost/v1/processing/jobs \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "format_conversion",
    "inputFile": "input.mov",
    "outputFormat": "mp4"
  }'
```

### Create thumbnail generation job
```bash
curl -X POST http://localhost/v1/processing/jobs \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "thumbnail_generation",
    "inputFile": "input.mp4",
    "parameters": {
      "timestamp": "00:00:30",
      "size": "320x180"
    }
  }'
```

### Get processing job details
```bash
curl -X GET http://localhost/v1/processing/jobs/550e8400-e29b-41d4-a716-446655440003 \
  -H "Authorization: Bearer valid-token"
```

### Get processing job result
```bash
curl -X GET http://localhost/v1/processing/jobs/550e8400-e29b-41d4-a716-446655440003/result \
  -H "Authorization: Bearer valid-token"
```

### Cancel processing job
```bash
curl -X DELETE http://localhost/v1/processing/jobs/550e8400-e29b-41d4-a716-446655440003 \
  -H "Authorization: Bearer valid-token"
```

## Video Analytics

### Create motion detection analysis
```bash
curl -X POST http://localhost/v1/processing/analytics \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "recordingId": "550e8400-e29b-41d4-a716-446655440002",
    "analysisType": "motion_detection",
    "parameters": {
      "sensitivity": "high",
      "confidence": 0.85
    }
  }'
```

### Create object detection analysis
```bash
curl -X POST http://localhost/v1/processing/analytics \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "recordingId": "550e8400-e29b-41d4-a716-446655440002",
    "analysisType": "object_detection",
    "parameters": {
      "confidence": 0.9
    }
  }'
```

### Create face detection analysis
```bash
curl -X POST http://localhost/v1/processing/analytics \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "recordingId": "550e8400-e29b-41d4-a716-446655440002",
    "analysisType": "face_detection",
    "parameters": {
      "sensitivity": "medium"
    }
  }'
```

### Create activity monitoring analysis
```bash
curl -X POST http://localhost/v1/processing/analytics \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{
    "recordingId": "550e8400-e29b-41d4-a716-446655440002",
    "analysisType": "activity_monitoring",
    "parameters": {
      "sensitivity": "medium"
    }
  }'
```

### Get analytics results
```bash
curl -X GET http://localhost/v1/processing/analytics/550e8400-e29b-41d4-a716-446655440004/results \
  -H "Authorization: Bearer valid-token"
```

## Authentication Testing

### Test without token (should return 401)
```bash
curl -X GET http://localhost/v1/webcams
```

### Test with invalid token (should return 401)
```bash
curl -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer invalid-token"
```

### Test with valid token (should return 200)
```bash
curl -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token"
```

## Pagination Examples

### List with pagination
```bash
# Skip first 10 items, limit to 20 results
curl -X GET "http://localhost/v1/webcams?skip=10&limit=20" \
  -H "Authorization: Bearer valid-token"
```

### List with filtering and pagination
```bash
curl -X GET "http://localhost/v1/recordings?status=completed&skip=0&limit=50" \
  -H "Authorization: Bearer valid-token"
```

## Useful Tips

### Save response to file
```bash
curl -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  > response.json
```

### Pretty print JSON response
```bash
curl -s -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" | jq .
```

### Get only specific field from response
```bash
curl -s -X GET http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" | jq '.webcams[0].id'
```

### Store ID in variable for reuse
```bash
WEBCAM_ID=$(curl -s -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{"name": "Camera", "url": "rtsp://...", "type": "rtsp"}' | jq -r '.id')

echo "Created webcam: $WEBCAM_ID"
```

### Chain operations
```bash
# Create webcam, connect, start stream, and record
WEBCAM=$(curl -s -X POST http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test", "url": "rtsp://test", "type": "rtsp"}')
WEBCAM_ID=$(echo $WEBCAM | jq -r '.id')

curl -s -X POST http://localhost/v1/webcams/$WEBCAM_ID/connect \
  -H "Authorization: Bearer valid-token"

STREAM=$(curl -s -X POST http://localhost/v1/streams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d "{\"webcamId\": \"$WEBCAM_ID\"}")
STREAM_ID=$(echo $STREAM | jq -r '.id')

curl -s -X POST http://localhost/v1/recordings \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d "{\"streamId\": \"$STREAM_ID\"}"
```
