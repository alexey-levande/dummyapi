# HOW-TO-DEPLOY.md - Deploy API to Production

**Time:** 5 minutes  
**Server:** data01.al64.abrdns.com  
**Method:** Docker container

## Prerequisites

✅ Production server already has:
- Docker installed
- Nginx configured as reverse proxy
- SSL certificates at `/etc/letsencrypt/live/data01.al64.abrdns.com/`

## Step 1: Connect to Production Server

```bash
ssh user@data01.al64.abrdns.com
```

## Step 2: Clone/Pull API Repository

```bash
# If first time:
git clone <repo-url> /opt/api
cd /opt/api

# If updating existing:
cd /opt/api
git pull origin main
```

## Step 3: Build Docker Image

```bash
cd /opt/api
docker build -t dummyapi:latest -f deploy/docker/Dockerfile src/
```

**Expected output:**
```
Sending build context to Docker daemon
Step 1/8 : FROM node:18-alpine
...
Successfully built abc123def456
Successfully tagged dummyapi:latest
```

## Step 4: Run Container

```bash
# Stop old container (if exists)
docker stop dummyapi || true
docker rm dummyapi || true

# Run new container
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest
```

**Check if running:**
```bash
docker ps | grep dummyapi
```

## Step 5: Verify Deployment

```bash
# Check container logs
docker logs dummyapi

# Test API endpoint (from production server)
curl http://localhost:3000/v1/health

# Test through Nginx (if configured to proxy)
curl -k https://data01.al64.abrdns.com/v1/health
```

**Expected response:**
```json
{
  "status": "ok",
  "timestamp": "2024-12-25T10:00:00Z",
  "version": "1.0.0"
}
```

## Troubleshooting

**Container won't start:**
```bash
# Check logs
docker logs dummyapi

# Check if port 3000 is in use
lsof -i :3000

# Check env file
cat /opt/api/config/production/.env.production
```

**Can't access from browser:**
- Verify Nginx is forwarding requests to port 3000
- Check SSL certificate path
- Verify firewall allows traffic

## Rollback

```bash
# Stop current container
docker stop dummyapi

# Run previous version (if tagged)
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:previous
```

---

**Next:** See [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md) for updating code and redeploying
