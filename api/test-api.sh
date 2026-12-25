#!/bin/bash

# Video API Test Script
# This script tests the main endpoints of the Video Processing & Webcam Management API

API_URL="${API_URL:-http://localhost}"
TOKEN="valid-token"

echo "======================================"
echo "Video API - Quick Test Script"
echo "======================================"
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Helper function for HTTP requests
test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local require_auth=${4:-true}
  
  echo -e "${YELLOW}Testing: ${method} ${endpoint}${NC}"
  
  if [ "$require_auth" = true ]; then
    if [ -z "$data" ]; then
      curl -s -X "$method" "${API_URL}${endpoint}" \
        -H "Authorization: Bearer ${TOKEN}" \
        -H "Content-Type: application/json" | jq . 2>/dev/null || echo "Invalid JSON response"
    else
      curl -s -X "$method" "${API_URL}${endpoint}" \
        -H "Authorization: Bearer ${TOKEN}" \
        -H "Content-Type: application/json" \
        -d "$data" | jq . 2>/dev/null || echo "Invalid JSON response"
    fi
  else
    curl -s -X "$method" "${API_URL}${endpoint}" | jq . 2>/dev/null || echo "Invalid JSON response"
  fi
  
  echo ""
}

# Test 1: Health Check (No Auth Required)
echo -e "${GREEN}1. Testing Health Check (No Authentication Required)${NC}"
test_endpoint "GET" "/v1/health" "" false
echo ""

# Test 2: List Webcams (Requires Auth)
echo -e "${GREEN}2. Testing List Webcams (Requires Auth)${NC}"
test_endpoint "GET" "/v1/webcams" "" true
echo ""

# Test 3: Create a Webcam
echo -e "${GREEN}3. Testing Create Webcam${NC}"
WEBCAM_DATA='{
  "name": "Front Door Camera",
  "url": "rtsp://192.168.1.100:554/stream",
  "type": "rtsp",
  "location": "Front Entrance",
  "credentials": {
    "username": "admin",
    "password": "password"
  }
}'
WEBCAM_RESPONSE=$(curl -s -X POST "${API_URL}/v1/webcams" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d "$WEBCAM_DATA")
echo "$WEBCAM_RESPONSE" | jq .
WEBCAM_ID=$(echo "$WEBCAM_RESPONSE" | jq -r '.id' 2>/dev/null)
echo ""

# Test 4: Get Webcam Details
if [ ! -z "$WEBCAM_ID" ] && [ "$WEBCAM_ID" != "null" ]; then
  echo -e "${GREEN}4. Testing Get Webcam Details${NC}"
  test_endpoint "GET" "/v1/webcams/${WEBCAM_ID}" "" true
  echo ""
  
  # Test 5: Connect to Webcam
  echo -e "${GREEN}5. Testing Connect to Webcam${NC}"
  test_endpoint "POST" "/v1/webcams/${WEBCAM_ID}/connect" '{"timeout": 30}' true
  echo ""
  
  # Test 6: Start Stream
  echo -e "${GREEN}6. Testing Start Stream${NC}"
  STREAM_DATA="{\"webcamId\": \"${WEBCAM_ID}\", \"format\": \"hls\", \"bitrate\": 2500}"
  STREAM_RESPONSE=$(curl -s -X POST "${API_URL}/v1/streams" \
    -H "Authorization: Bearer ${TOKEN}" \
    -H "Content-Type: application/json" \
    -d "$STREAM_DATA")
  echo "$STREAM_RESPONSE" | jq .
  STREAM_ID=$(echo "$STREAM_RESPONSE" | jq -r '.id' 2>/dev/null)
  echo ""
  
  if [ ! -z "$STREAM_ID" ] && [ "$STREAM_ID" != "null" ]; then
    # Test 7: Get Stream Stats
    echo -e "${GREEN}7. Testing Get Stream Statistics${NC}"
    test_endpoint "GET" "/v1/streams/${STREAM_ID}/stats" "" true
    echo ""
    
    # Test 8: Start Recording
    echo -e "${GREEN}8. Testing Start Recording${NC}"
    RECORDING_DATA="{\"streamId\": \"${STREAM_ID}\", \"format\": \"mp4\", \"quality\": \"high\"}"
    RECORDING_RESPONSE=$(curl -s -X POST "${API_URL}/v1/recordings" \
      -H "Authorization: Bearer ${TOKEN}" \
      -H "Content-Type: application/json" \
      -d "$RECORDING_DATA")
    echo "$RECORDING_RESPONSE" | jq .
    RECORDING_ID=$(echo "$RECORDING_RESPONSE" | jq -r '.id' 2>/dev/null)
    echo ""
    
    if [ ! -z "$RECORDING_ID" ] && [ "$RECORDING_ID" != "null" ]; then
      # Test 9: Stop Recording
      echo -e "${GREEN}9. Testing Stop Recording${NC}"
      test_endpoint "POST" "/v1/recordings/${RECORDING_ID}/stop" "" true
      echo ""
    fi
    
    # Test 10: Pause Stream
    echo -e "${GREEN}10. Testing Pause Stream${NC}"
    test_endpoint "POST" "/v1/streams/${STREAM_ID}/pause" "" true
    echo ""
    
    # Test 11: Resume Stream
    echo -e "${GREEN}11. Testing Resume Stream${NC}"
    test_endpoint "POST" "/v1/streams/${STREAM_ID}/resume" "" true
    echo ""
  fi
  
  # Test 12: Create Processing Job
  echo -e "${GREEN}12. Testing Create Processing Job${NC}"
  JOB_DATA='{
    "type": "transcoding",
    "inputFile": "recording.mp4",
    "outputFormat": "avi"
  }'
  test_endpoint "POST" "/v1/processing/jobs" "$JOB_DATA" true
  echo ""
fi

# Test 13: Unauthorized Access Test
echo -e "${GREEN}13. Testing Unauthorized Access (No Token)${NC}"
echo -e "${YELLOW}Testing: GET /v1/webcams (without token)${NC}"
curl -s -X GET "${API_URL}/v1/webcams" | jq .
echo ""

# Test 14: Invalid Token Test
echo -e "${GREEN}14. Testing Invalid Token${NC}"
echo -e "${YELLOW}Testing: GET /v1/webcams (with invalid token)${NC}"
curl -s -X GET "${API_URL}/v1/webcams" \
  -H "Authorization: Bearer invalid-token" | jq .
echo ""

echo -e "${GREEN}======================================"
echo "Test Complete!"
echo "======================================${NC}"
