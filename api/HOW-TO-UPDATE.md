# HOW-TO-UPDATE.md - Update API Code and Redeploy

**Time:** 10 minutes  
**Purpose:** Make changes to API code and redeploy to production

## Workflow Overview

```
1. Make code changes (local)
2. Test locally
3. Push to git
4. Deploy to production server
5. Verify
```

## Step 1: Make Code Changes Locally

```bash
cd dummyapi/api/src

# Edit the API
nano api/server.js

# Example: Add new endpoint
# Then save (Ctrl+X, then Y, then Enter)
```

## Step 2: Test Changes Locally

```bash
# Make sure server is running
npm start

# In another terminal, test endpoint
curl http://localhost:3000/v1/health

# Test your new endpoint
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/my-new-endpoint
```

**If tests fail:**
- Check error message in server logs
- Review code change
- Fix and retest

## Step 3: Commit and Push

```bash
cd dummyapi/api  # Go to api folder

# Check status
git status

# Stage changes
git add .

# Commit
git commit -m "feat: Add new endpoint

- Describe what changed
- Why you made the change"

# Push to repository
git push origin main
```

## Step 4: Deploy to Production

Connect to production server:

```bash
ssh user@data01.al64.abrdns.com
cd /opt/api
```

**Pull latest code:**

```bash
git pull origin main
```

**Stop old container:**

```bash
docker stop dummyapi
docker rm dummyapi
```

**Rebuild Docker image:**

```bash
cd deploy/docker
docker build -t dummyapi:latest .
```

**Run new container:**

```bash
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest
```

## Step 5: Verify Deployment

```bash
# Check if container is running
docker ps | grep dummyapi

# Check logs
docker logs dummyapi

# Test endpoint
curl http://localhost:3000/v1/health

# Test through Nginx
curl -k https://data01.al64.abrdns.com/v1/health
```

## Quick Deploy Script

**Create `deploy.sh` on production server:**

```bash
#!/bin/bash
cd /opt/api
git pull origin main
cd deploy/docker
docker build -t dummyapi:latest .
docker stop dummyapi || true
docker rm dummyapi || true
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest
echo "Deployment complete"
docker logs dummyapi
```

**Make executable:**

```bash
chmod +x deploy.sh
```

**Then deploy with:**

```bash
./deploy.sh
```

## Updating Dependencies

**If you add new npm packages locally:**

```bash
npm install new-package-name
# This updates package.json and package-lock.json
```

**Then:**

1. Commit and push
2. Deploy (Dockerfile installs from package.json)

## Rollback to Previous Version

**If deployment breaks:**

```bash
# Option 1: Use git to revert
cd /opt/api
git log --oneline  # See recent commits
git revert <commit-hash>
git push origin main
# Then redeploy

# Option 2: Stop current, run previous Docker image
docker stop dummyapi
docker rm dummyapi
docker tag dummyapi:previous dummyapi:latest  # (if you tagged it)
docker run -d \
  --name dummyapi \
  --restart always \
  -p 3000:3000 \
  --env-file /opt/api/config/production/.env.production \
  dummyapi:latest
```

## Configuration Changes

**If you need to change environment variables:**

```bash
# On production server
nano /opt/api/config/production/.env.production

# Edit values (e.g., JWT_SECRET)

# Restart container
docker restart dummyapi

# Verify
docker logs dummyapi
```

## Git Branching (Advanced)

**For larger changes, use feature branches:**

```bash
# Local: Create branch
git checkout -b feature/new-feature

# Make changes
nano api/server.js

# Commit to branch
git add .
git commit -m "feat: New feature"

# Push branch
git push origin feature/new-feature

# On GitHub/GitLab: Create Pull Request
# After review and approval: Merge to main
```

**Then deploy main branch:**

```bash
# Production server
cd /opt/api
git checkout main
git pull origin main
# ... rebuild and redeploy ...
```

## Deployment Checklist

Before deploying to production:

- ✅ Code tested locally
- ✅ No console errors
- ✅ API endpoints tested
- ✅ Changes committed to git
- ✅ Changes pushed to main branch
- ✅ Familiar with rollback procedure

After deploying:

- ✅ Container started successfully
- ✅ No errors in `docker logs dummyapi`
- ✅ Health endpoint responds
- ✅ Production endpoint responds
- ✅ Authentication working

## Useful Docker Commands

```bash
# View running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View container logs
docker logs dummyapi

# Real-time logs
docker logs -f dummyapi

# Stop container
docker stop dummyapi

# Start container
docker start dummyapi

# Restart container
docker restart dummyapi

# Remove container
docker rm dummyapi

# View Docker images
docker images

# Remove image
docker rmi dummyapi:latest

# Execute command in container
docker exec -it dummyapi sh
```

---

**Next:** See [HOW-TO-TROUBLESHOOT.md](HOW-TO-TROUBLESHOOT.md) for common issues
