# HOW-TO-TROUBLESHOOT.md - Common Issues & Solutions

**Purpose:** Quick fixes for common problems

## Container Won't Start

**Error:** `docker run ... dummyapi:latest` fails

**Check:**

```bash
# Check if image exists
docker images | grep dummyapi

# Check Docker daemon is running
docker info

# View full error
docker logs dummyapi

# Check if port 3000 is in use
lsof -i :3000
```

**Solutions:**

```bash
# If port in use, kill process
kill -9 <PID>

# If image doesn't exist, rebuild
cd /opt/api/deploy/docker
docker build -t dummyapi:latest .

# If build fails, check Dockerfile
cat Dockerfile

# Check Node.js version in Dockerfile
docker pull node:18-alpine
```

## API Returns 401 (Unauthorized)

**When:** `curl http://localhost:3000/v1/users` returns 401

**Cause:** Missing or invalid authentication token

**Solution:**

```bash
# Add valid token
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/users

# Check JWT_SECRET in .env
cat /opt/api/config/production/.env.production | grep JWT_SECRET

# Verify token format (should be "Bearer <token>")
# Not: "valid-token" (missing "Bearer ")
# Not: "Authorization: valid-token" (should be "Bearer")
```

## API Returns 404 (Not Found)

**When:** Endpoint doesn't respond

**Cause:** Wrong endpoint or API version

**Solution:**

```bash
# Check health endpoint (always works)
curl http://localhost:3000/v1/health

# Check endpoint path
cat /opt/api/docs/api-reference/swagger.yaml | grep -A5 "paths:"

# Verify API version (v1 vs v2)
curl http://localhost:3000/v1/health  # Try v1

# Check if container is running
docker ps | grep dummyapi
```

## API Returns 500 (Server Error)

**When:** Endpoint returns 500 or error message

**Cause:** Bug in code or missing configuration

**Solution:**

```bash
# Check container logs
docker logs dummyapi

# Look for error messages
docker logs dummyapi 2>&1 | grep -i error

# Check environment variables
docker exec dummyapi env | grep -E "JWT_SECRET|API_VERSION"

# Check if file uploads directory exists
docker exec dummyapi ls -la uploads/

# Check disk space (if uploads are involved)
df -h
```

## Can't Access from Browser (HTTPS)

**When:** `https://data01.al64.abrdns.com/v1/health` doesn't work

**Cause:** Nginx not forwarding, SSL issue, or container not running

**Solution:**

```bash
# Check container is running
docker ps | grep dummyapi

# Test container directly
curl http://localhost:3000/v1/health

# Check Nginx configuration
cat /etc/nginx/sites-enabled/default  # or relevant config

# Verify Nginx is forwarding to port 3000
grep -A10 "proxy_pass" /etc/nginx/sites-enabled/default

# Check SSL certificate
ls -la /etc/letsencrypt/live/data01.al64.abrdns.com/

# Restart Nginx if config changed
sudo systemctl restart nginx

# Test through Nginx
curl -k http://localhost/v1/health  # HTTP (if proxy set up)
curl -k https://localhost/v1/health  # HTTPS (if proxy set up)
```

## Nginx Not Proxying Requests

**When:** Browser works, but API doesn't get request

**Cause:** Nginx not configured or restarted

**Solution:**

```bash
# Check Nginx is running
sudo systemctl status nginx

# Check Nginx config syntax
sudo nginx -t

# Check if proxy_pass is configured
grep "proxy_pass" /etc/nginx/sites-enabled/default

# Should have something like:
# location /v1/ {
#   proxy_pass http://localhost:3000;
# }

# Reload Nginx (doesn't restart, just reloads config)
sudo systemctl reload nginx

# Or restart
sudo systemctl restart nginx

# Check Nginx logs
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log
```

## File Upload Not Working

**When:** Upload endpoint returns error

**Cause:** Upload directory doesn't exist or no permissions

**Solution:**

```bash
# Check uploads directory exists in container
docker exec dummyapi ls -la uploads/

# Create if missing
docker exec dummyapi mkdir -p uploads

# Check permissions
docker exec dummyapi ls -ld uploads/

# Check UPLOAD_DIR environment variable
docker exec dummyapi env | grep UPLOAD_DIR

# Check disk space
df -h
```

## Container Keeps Restarting

**When:** `docker ps` shows container status as "restarting"

**Cause:** Application crashes on start

**Solution:**

```bash
# Check logs for error
docker logs dummyapi

# Common causes:
# 1. Missing environment variables
docker exec dummyapi env | head

# 2. Port already in use
lsof -i :3000

# 3. File permissions
docker exec dummyapi ls -la config/

# 4. Missing dependencies
# Check package.json and package-lock.json

# 5. Corrupt database or cache
# (depends on API implementation)

# To debug interactively
docker run -it \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest /bin/sh
```

## High Memory Usage

**When:** Server is slow or memory full

**Cause:** Container using too much memory, memory leak

**Solution:**

```bash
# Check container resource usage
docker stats dummyapi

# See memory limit
docker inspect dummyapi | grep -A5 "Memory"

# If memory leak suspected, restart
docker restart dummyapi

# Check for large files
docker exec dummyapi du -sh uploads/

# Clean old files
docker exec dummyapi rm -rf uploads/*

# Or add memory limit to container
docker stop dummyapi
docker rm dummyapi
docker run -d \
  --name dummyapi \
  --memory="512m" \
  --memory-swap="1g" \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest
```

## Git Pull Fails

**When:** Deployment script fails at `git pull`

**Cause:** Uncommitted changes, merge conflict, or no git access

**Solution:**

```bash
# Check git status
cd /opt/api
git status

# If uncommitted changes:
git stash  # Save changes
git pull origin main

# If merge conflict:
git reset --hard origin/main  # Discard local changes

# If permission denied:
# Check SSH key is configured
ssh-keygen -t rsa -b 4096
# Add public key to GitHub/GitLab

# If certificate error:
git config --global http.sslVerify false  # Temporary fix
```

## Docker Build Fails

**When:** `docker build` command fails

**Cause:** Dockerfile error, missing base image, or build context

**Solution:**

```bash
# Check Dockerfile syntax
cat deploy/docker/Dockerfile

# Pull base image
docker pull node:18-alpine

# Try build with verbose output
docker build -t dummyapi:latest . -v

# Check if Dockerfile exists
ls -la deploy/docker/Dockerfile

# Check build context
cd deploy/docker
docker build -t dummyapi:latest .
# Should see: "Sending build context to Docker daemon"

# If node_modules is huge:
# Add node_modules to .dockerignore
echo "node_modules" >> deploy/docker/.dockerignore
```

## Network Issues

**When:** Container can't reach external services

**Cause:** Docker network isolated, DNS, or firewall

**Solution:**

```bash
# Test from container
docker exec dummyapi ping 8.8.8.8

# Check Docker network
docker network ls
docker network inspect bridge

# Restart Docker daemon
sudo systemctl restart docker

# If behind corporate firewall:
# Configure DNS
# docker run --dns 8.8.8.8 ...
```

## Logs Show "Cannot find module"

**When:** `Error: Cannot find module 'xxx'`

**Cause:** Dependency not installed or package-lock.json mismatch

**Solution:**

```bash
# In Dockerfile, ensure npm install runs:
# RUN npm install

# Check package.json
cat src/package.json | grep -A20 "dependencies"

# Check if package is listed
grep "module-name" src/package.json

# If missing, add it locally:
cd src
npm install module-name

# Then commit and redeploy
git add package.json package-lock.json
git commit -m "fix: Add missing dependency"
git push origin main
# Redeploy
```

## Quick Restart

If everything else fails, full restart:

```bash
# Stop container
docker stop dummyapi

# Remove container
docker rm dummyapi

# Remove image
docker rmi dummyapi:latest

# Rebuild
cd /opt/api/deploy/docker
docker build -t dummyapi:latest .

# Run
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest

# Check
docker logs dummyapi
curl http://localhost:3000/v1/health
```

## Get Help

**If issue persists:**

1. Check logs: `docker logs dummyapi`
2. Check environment: `docker exec dummyapi env`
3. Test manually: `docker exec dummyapi curl http://localhost:3000/v1/health`
4. Review code changes: `git log --oneline -5`
5. Check production server resources: `df -h`, `free -h`, `top`

---

**More help:** See [README.md](README.md) or other HOW-TO files
