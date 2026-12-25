# Accessing Swagger/API Documentation

The Video Processing & Webcam Management API now includes **multiple ways to access the API specification and documentation**.

## 🌐 Public Documentation Endpoints

All documentation endpoints are **public** (no authentication required):

### 1. Swagger UI (Interactive Documentation)
```
http://localhost/docs
```
✓ Beautiful interactive API documentation
✓ Try-it-out feature for all endpoints
✓ Real-time API exploration
✓ Requires Swagger UI loaded from CDN
✓ **Recommended for browsing the API**

### 2. Swagger YAML Specification
```
http://localhost/swagger.yaml
```
✓ Raw OpenAPI 3.0.0 specification in YAML format
✓ Can be imported into Postman, Insomnia, etc.
✓ Machine-readable format
✓ 28 KB complete specification

### 3. API Specification Info (JSON)
```
http://localhost/api/spec
```
✓ JSON response with API metadata
✓ Shows endpoint count, models count, format info
✓ Quick status check

---

## 📖 Usage Examples

### Access Swagger UI
```bash
# Open in browser
curl http://localhost/docs
# Or simply visit: http://localhost/docs
```

### Download Swagger YAML
```bash
# Save to file
curl http://localhost/swagger.yaml -o api-spec.yaml

# View in terminal
curl http://localhost/swagger.yaml | head -50
```

### Get API Info
```bash
curl http://localhost/api/spec
```

Expected response:
```json
{
  "message": "API Specification",
  "format": "OpenAPI 3.0.0",
  "endpoints": 30,
  "models": 15,
  "swaggerUrl": "/swagger.yaml",
  "description": "Video Processing & Webcam Management API"
}
```

---

## 🔍 Accessing with Authentication

All documentation endpoints are **public**, but you can still access them with a token:

```bash
# With token (optional)
curl http://localhost/docs \
  -H "Authorization: Bearer valid-token"

# Without token (also works - public endpoint)
curl http://localhost/docs
```

---

## 🛠️ Using Swagger File in Other Tools

### Postman
1. Open Postman
2. File → Import
3. Select "Link" tab
4. Paste: `http://localhost/swagger.yaml`
5. Click Import
6. All endpoints will be available in Postman collections

### Insomnia
1. Open Insomnia
2. Create → Import from URL
3. Paste: `http://localhost/swagger.yaml`
4. Click Import
5. All endpoints loaded

### VS Code + REST Client
Create a `.rest` file and use the Swagger URL:
```
@baseUrl = http://localhost
@token = valid-token

### Get Swagger Spec
GET {{baseUrl}}/swagger.yaml
```

### OpenAPI Inspector
Visit: https://swagger.io/tools/swagger-inspector/
Paste URL: `http://localhost/swagger.yaml`

---

## 📱 Online Swagger UI

You can also use online Swagger UI without downloading anything:

### Method 1: Swagger UI Editor
1. Visit: https://editor.swagger.io
2. File → Import URL
3. Paste: `http://localhost:3000/swagger.yaml` (use `:3000` for direct API access)
4. API documentation loads

### Method 2: Swagger UI Online
1. Visit: https://swagger.io/tools/swagger-ui/
2. Configure URL: `http://localhost/swagger.yaml`
3. View interactive documentation

---

## 📊 Available Documentation Endpoints Summary

| Endpoint | Method | Auth Required | Purpose |
|----------|--------|---|---------|
| `/docs` | GET | ❌ No | Interactive Swagger UI |
| `/swagger.yaml` | GET | ❌ No | Raw OpenAPI spec (YAML) |
| `/api/spec` | GET | ❌ No | API metadata (JSON) |
| `/v1/health` | GET | ❌ No | Health check |

---

## 🚀 Complete Workflow

### 1. Start the API
```bash
docker-compose up --build
```

### 2. Access Documentation
```bash
# Option A: Interactive (Browser)
http://localhost/docs

# Option B: Raw spec (Browser or curl)
http://localhost/swagger.yaml

# Option C: Check health
curl http://localhost/v1/health
```

### 3. Test an Endpoint (with Authentication)
```bash
curl http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token"
```

---

## 🔧 API Documentation Details

### What's Included in Swagger Spec

✅ **30+ Endpoints**
- Webcam management (7 endpoints)
- Stream management (7 endpoints)
- Recording management (7 endpoints)
- Processing jobs (5 endpoints)
- Analytics (2 endpoints)
- Health & Documentation (3 endpoints)

✅ **15+ Data Models**
- Webcam, WebcamInput, WebcamUpdate
- Stream, StreamInput, StreamStats
- Recording, RecordingInput
- ProcessingJob, ProcessingJobInput, ProcessingResult
- AnalyticsJob, AnalyticsInput, AnalyticsResults
- Resolution, Error

✅ **Complete Request/Response Schemas**
- All parameters documented
- All status codes listed
- Error responses documented
- Example values provided

✅ **Security Schemes**
- Bearer Token authentication
- API Key support
- 401 responses documented

---

## 🎓 Learning Path

### For Beginners
1. Visit `/docs` → Browse interactively
2. Scroll through endpoints
3. Click "Try it out" on `/v1/health`
4. See how responses look

### For Integration
1. Download `/swagger.yaml`
2. Import into Postman/Insomnia
3. Authenticate with bearer token
4. Test endpoints

### For Developers
1. Read `README.md` for architecture
2. Review `/swagger.yaml` for contracts
3. Check `CURL_EXAMPLES.md` for patterns
4. Study `server.js` for implementation

---

## 📋 Troubleshooting

### "Cannot access /docs"
- Ensure API is running: `docker-compose up`
- Check port 80 is accessible
- If using direct access: `http://localhost:3000/docs`

### "Swagger UI not loading"
- Requires internet for CDN resources
- Offline option: Download swagger-ui files locally
- Alternative: Use offline tools like Postman

### "Swagger YAML not loading in UI"
- Ensure `/swagger.yaml` endpoint returns YAML
- Try curl: `curl http://localhost/swagger.yaml`
- Check YAML syntax: `yamllint swagger.yaml`

### "Cannot import in Postman"
- Ensure Postman can reach the URL
- Try downloading first: `curl http://localhost/swagger.yaml -o spec.yaml`
- Then import the file locally

---

## 🎯 Quick Reference

```bash
# Health check (verify API is running)
curl http://localhost/v1/health

# Get API metadata
curl http://localhost/api/spec

# Download OpenAPI spec
curl http://localhost/swagger.yaml -o spec.yaml

# View API in browser
# Open: http://localhost/docs

# Test an endpoint with auth
curl http://localhost/v1/webcams \
  -H "Authorization: Bearer valid-token"
```

---

## 📌 Important Notes

✅ **All documentation endpoints are public** - No authentication required
✅ **Swagger spec is always up-to-date** - Served from `/swagger.yaml` 
✅ **Multiple access methods** - Browser, curl, postman, insomnia, etc.
✅ **Full OpenAPI 3.0.0 compliant** - Works with all OpenAPI tools
✅ **Production ready** - Safe to expose documentation endpoints

---

## Support

For more information:
- Full API docs: See `/docs` or `README.md`
- Code examples: See `CURL_EXAMPLES.md`
- Architecture: See `server.js`
- Detailed spec: See `swagger.yaml`

---

**Last Updated:** 2024-12-25
**API Version:** 1.0.0
**Swagger Version:** 3.0.0
