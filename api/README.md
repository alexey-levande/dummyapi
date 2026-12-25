# Video Processing & Webcam Management API

**Domain:** `data01.al64.abrdns.com`  
**Type:** Docker container running Express.js  
**Status:** ✅ Production-ready

## Quick Links

- **Deploy to production:** [HOW-TO-DEPLOY.md](HOW-TO-DEPLOY.md)
- **Configure Nginx:** [HOW-TO-NGINX.md](HOW-TO-NGINX.md)
- **Local development:** [HOW-TO-DEVELOP.md](HOW-TO-DEVELOP.md)
- **Test the API:** [HOW-TO-TEST.md](HOW-TO-TEST.md)
- **Update & redeploy:** [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md)
- **Troubleshoot issues:** [HOW-TO-TROUBLESHOOT.md](HOW-TO-TROUBLESHOOT.md)

## API Overview

**843 lines of Express.js code** with 30+ endpoints for:
- Video processing
- Webcam management
- File uploads
- User management
- Health checks

**Authentication:** Bearer token (JWT)  
**Public endpoint:** `/v1/health` (no auth required)

## Project Structure

```
api/
├── src/api/server.js              (843 lines, 30+ endpoints)
├── src/package.json               (Node.js dependencies)
├── config/production/.env.production  (secrets)
├── deploy/docker/Dockerfile       (Docker image)
└── docs/api-reference/swagger.yaml   (OpenAPI spec)
```

## Deployment

The production server (`data01.al64.abrdns.com`) already has:
- ✅ SSL certificates at `/etc/letsencrypt/live/data01.al64.abrdns.com/`
- ✅ Nginx reverse proxy configured
- ✅ Docker installed and running

Just follow [HOW-TO-DEPLOY.md](HOW-TO-DEPLOY.md) to deploy the API container.

## Development

To set up local development environment, see [HOW-TO-DEVELOP.md](HOW-TO-DEVELOP.md)

## Testing

To test the API, see [HOW-TO-TEST.md](HOW-TO-TEST.md)

## Common Tasks

| Task | File |
|------|------|
| Deploy to production | [HOW-TO-DEPLOY.md](HOW-TO-DEPLOY.md) |
| Configure Nginx reverse proxy | [HOW-TO-NGINX.md](HOW-TO-NGINX.md) |
| Update API code & redeploy | [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md) |
| Set up local development | [HOW-TO-DEVELOP.md](HOW-TO-DEVELOP.md) |
| Test endpoints | [HOW-TO-TEST.md](HOW-TO-TEST.md) |
| Fix issues | [HOW-TO-TROUBLESHOOT.md](HOW-TO-TROUBLESHOOT.md) |
| View API spec | [docs/api-reference/swagger.yaml](docs/api-reference/swagger.yaml) |

---

**Version:** 1.0.0  
**Last Updated:** 2024-12-25
