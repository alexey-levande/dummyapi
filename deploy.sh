#!/bin/bash

# DummyAPI Deployment Script
# This script automates the full deployment process to production server
# Usage: ./deploy.sh

set -e  # Exit on any error

echo "======================================================================"
echo "DummyAPI Deployment Script"
echo "======================================================================"

# Step 1: Pull from Git
echo ""
echo "STEP 1: Pulling latest code from Git repository..."
cd /mnt/c/al/Projects/Study/ai/dummyapi
git pull origin main
if [ $? -eq 0 ]; then
    echo "✓ Git pull successful"
else
    echo "✗ Git pull failed"
    exit 1
fi

# Step 2: Check and remove existing backend container
echo ""
echo "STEP 2: Checking for existing backend container..."
CONTAINER_ID=$(docker ps -aq -f "name=dummyapi" 2>/dev/null || echo "")
if [ -n "$CONTAINER_ID" ]; then
    echo "Found existing container(s): $CONTAINER_ID"
    echo "Stopping and removing container..."
    docker stop $CONTAINER_ID 2>/dev/null || true
    docker rm $CONTAINER_ID 2>/dev/null || true
    echo "✓ Container removed successfully"
else
    echo "✓ No existing backend container found"
fi

# Step 3: Build new Docker image
echo ""
echo "STEP 3: Building new Docker image..."
cd /mnt/c/al/Projects/Study/ai/dummyapi/api
docker build -t dummyapi:latest -f deploy/docker/Dockerfile src/
if [ $? -eq 0 ]; then
    echo "✓ Docker image built successfully"
else
    echo "✗ Docker image build failed"
    exit 1
fi

# Step 4: Run backend container
echo ""
echo "STEP 4: Running backend container..."
docker run -d \
    --name dummyapi \
    --restart unless-stopped \
    -p 3000:3000 \
    -e NODE_ENV=production \
    dummyapi:latest

CONTAINER_ID=$(docker ps -aq -f "name=dummyapi" 2>/dev/null)
if [ -n "$CONTAINER_ID" ]; then
    echo "✓ Backend container running (ID: $CONTAINER_ID)"
    echo "  Waiting 3 seconds for container to stabilize..."
    sleep 3
else
    echo "✗ Failed to start backend container"
    exit 1
fi

# Step 5: Replace Nginx configuration
echo ""
echo "STEP 5: Replacing Nginx configuration..."
NGINX_CONFIG="/etc/nginx/sites-available/default"
SOURCE_CONFIG="/mnt/c/al/Projects/Study/ai/dummyapi/api/deploy/nginx/nginx.conf.production"

if [ ! -f "$SOURCE_CONFIG" ]; then
    echo "✗ Source Nginx config not found at $SOURCE_CONFIG"
    exit 1
fi

if [ ! -d "/etc/nginx/sites-available" ]; then
    echo "✗ Nginx not installed or config directory not found"
    exit 1
fi

sudo cp "$SOURCE_CONFIG" "$NGINX_CONFIG"
if [ $? -eq 0 ]; then
    echo "✓ Nginx configuration replaced successfully"
else
    echo "✗ Failed to replace Nginx configuration"
    exit 1
fi

# Step 6: Replace website files
echo ""
echo "STEP 6: Replacing website files..."
WEBSITE_SOURCE="/mnt/c/al/Projects/Study/ai/dummyapi/www"
WEBSITE_DEST="/var/www/data01.al64.abrdns.com"

if [ ! -d "$WEBSITE_SOURCE" ]; then
    echo "✗ Website source directory not found at $WEBSITE_SOURCE"
    exit 1
fi

# Create website directory if it doesn't exist
if [ ! -d "$WEBSITE_DEST" ]; then
    echo "Creating website directory: $WEBSITE_DEST"
    sudo mkdir -p "$WEBSITE_DEST"
fi

# Copy website files
sudo cp -r "$WEBSITE_SOURCE"/* "$WEBSITE_DEST/"
if [ $? -eq 0 ]; then
    echo "✓ Website files copied successfully"
else
    echo "✗ Failed to copy website files"
    exit 1
fi

# Set proper permissions
sudo chown -R www-data:www-data "$WEBSITE_DEST"
sudo chmod -R 755 "$WEBSITE_DEST"
if [ $? -eq 0 ]; then
    echo "✓ Website permissions set correctly"
else
    echo "✗ Failed to set website permissions"
    exit 1
fi

# Step 7: Reload Nginx
echo ""
echo "STEP 7: Reloading Nginx..."
sudo nginx -t
if [ $? -eq 0 ]; then
    echo "✓ Nginx configuration is valid"
    sudo systemctl reload nginx
    if [ $? -eq 0 ]; then
        echo "✓ Nginx reloaded successfully"
    else
        echo "✗ Failed to reload Nginx"
        exit 1
    fi
else
    echo "✗ Nginx configuration has errors"
    exit 1
fi

# Final verification
echo ""
echo "======================================================================"
echo "STEP 8: Verifying Deployment..."
echo "======================================================================"

echo ""
echo "Docker Container Status:"
docker ps -a -f "name=dummyapi" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo "Nginx Status:"
sudo systemctl status nginx --no-pager | head -3

echo ""
echo "Website Directory:"
ls -lah "$WEBSITE_DEST" | head -8

echo ""
echo "======================================================================"
echo "✓ DEPLOYMENT COMPLETE!"
echo "======================================================================"
echo ""
echo "Next steps:"
echo "  1. Test health endpoint: curl https://data01.al64.abrdns.com/api/v1/health"
echo "  2. Test login endpoint: curl -X POST https://data01.al64.abrdns.com/api/v1/login -H 'Content-Type: application/json' -d '{\"email\":\"test@example.com\",\"password\":\"test123\"}'"
echo "  3. Access website: https://data01.al64.abrdns.com/"
echo "  4. Access Swagger docs: https://data01.al64.abrdns.com/api/docs"
echo ""
