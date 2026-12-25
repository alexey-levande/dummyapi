# HOW-TO-TEST.md - Test the API

**Time:** 5 minutes  
**Prerequisites:** API running (see [HOW-TO-DEVELOP.md](HOW-TO-DEVELOP.md) for local or [HOW-TO-DEPLOY.md](HOW-TO-DEPLOY.md) for production)

## Quick Test

```bash
# Health check (no auth required)
curl http://localhost:3000/v1/health

# Expected response:
# {"status":"ok","timestamp":"...","version":"1.0.0"}
```

## Testing with Authentication

The API uses Bearer token authentication. Use `valid-token` as test token:

```bash
# Valid token (should work)
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/health

# Invalid token (should return 401)
curl -H "Authorization: Bearer bad-token" \
     http://localhost:3000/v1/health

# No auth (should return 401 for protected endpoints)
curl http://localhost:3000/v1/users
```

## Testing File Upload

```bash
# Create test file
echo "This is test content" > test.txt

# Upload file
curl -F "file=@test.txt" \
     -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/upload

# File should be in src/uploads/ directory

# Cleanup
rm test.txt
```

## Using Postman

**Import API Specification:**

1. Download [Postman](https://www.postman.com/downloads/)
2. Click "Import" button
3. Select `docs/api-reference/swagger.yaml`
4. All endpoints are now available to test

**Add Authorization:**

1. Select request
2. Click "Authorization" tab
3. Choose "Bearer Token"
4. Enter: `valid-token`
5. Click "Send"

## Using curl for All Endpoints

**Health Check:**
```bash
curl http://localhost:3000/v1/health
```

**Get Users:**
```bash
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/users
```

**Create User:**
```bash
curl -X POST http://localhost:3000/v1/users \
     -H "Authorization: Bearer valid-token" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "John Doe",
       "email": "john@example.com"
     }'
```

**Get Specific User:**
```bash
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/users/1
```

**Update User:**
```bash
curl -X PUT http://localhost:3000/v1/users/1 \
     -H "Authorization: Bearer valid-token" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Jane Doe"
     }'
```

**Delete User:**
```bash
curl -X DELETE http://localhost:3000/v1/users/1 \
     -H "Authorization: Bearer valid-token"
```

## Automated Testing

If test script exists:

```bash
cd /api
./tests/test-api.sh
```

## Testing Production Server

Replace `localhost:3000` with `data01.al64.abrdns.com`:

```bash
# Health check through HTTPS
curl -k https://data01.al64.abrdns.com/v1/health

# With authentication
curl -k -H "Authorization: Bearer valid-token" \
     https://data01.al64.abrdns.com/v1/users

# Note: -k flag ignores SSL certificate verification (for testing only)
```

## Load Testing

**Simple load test with curl:**

```bash
# Send 100 requests
for i in {1..100}; do
  curl -s http://localhost:3000/v1/health > /dev/null &
done
wait
echo "Done"
```

**Better option - use Apache Bench:**

```bash
# Install (macOS)
# Already installed on macOS

# Install (Linux)
sudo apt-get install apache2-utils

# Run test: 1000 requests, 10 concurrent
ab -n 1000 -c 10 http://localhost:3000/v1/health
```

## Logging & Monitoring

**View API Logs:**

```bash
# Local development (from terminal where server runs)
# Logs appear in real-time

# Production (from server)
docker logs dummyapi -f

# Or if logs are written to file
tail -f /opt/api/logs/api/app.log
```

## Response Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | GET /v1/health |
| 201 | Created | POST /v1/users |
| 400 | Bad request | Missing required field |
| 401 | Unauthorized | Invalid or missing token |
| 403 | Forbidden | Token not allowed for endpoint |
| 404 | Not found | Invalid endpoint |
| 500 | Server error | Bug in API |

## Troubleshooting Tests

**"Connection refused"**
- API not running? Start with `npm start` or `docker run`
- Wrong port? Check `.env` file
- Wrong URL? Check IP/domain

**"401 Unauthorized"**
- Missing Authorization header
- Wrong token (should be `valid-token` for testing)
- Endpoint requires auth

**"404 Not Found"**
- Endpoint doesn't exist
- Check endpoint path in `docs/api-reference/swagger.yaml`
- Check API version (v1 vs v2)

**"500 Server Error"**
- Bug in API code
- Check server logs
- Verify input data format
- Check environment variables

---

**Next:** See [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md) for updating code and redeploying
