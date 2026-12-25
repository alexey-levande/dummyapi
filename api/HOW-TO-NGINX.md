# HOW-TO-NGINX.md - Nginx Configuration & Setup

**Time:** 10 minutes  
**Purpose:** Set up Nginx as reverse proxy for API

## Quick Setup

For production server (data01.al64.abrdns.com):

```bash
sudo cp deploy/nginx/nginx.conf.production /etc/nginx/sites-available/data01.al64.abrdns.com
sudo ln -s /etc/nginx/sites-available/data01.al64.abrdns.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## What This Does

Nginx acts as a **reverse proxy** between:
- Internet → (HTTPS port 443) → Nginx → (HTTP port 3000) → Docker container

Benefits:
- ✅ Handles SSL/TLS encryption
- ✅ Distributes traffic
- ✅ Rate limiting
- ✅ Security headers
- ✅ Logging

## Production Configuration

**File:** `deploy/nginx/nginx.conf.production`

### Key Features

**SSL/TLS (Let's Encrypt)**
```nginx
ssl_certificate /etc/letsencrypt/live/data01.al64.abrdns.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/data01.al64.abrdns.com/privkey.pem;
```
Your existing certificates are automatically used.

**HTTP → HTTPS Redirect**
```nginx
server {
    listen 80;
    return 301 https://$server_name$request_uri;
}
```
Forces all HTTP traffic to HTTPS.

**Rate Limiting**
```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req zone=api_limit burst=20 nodelay;
```
Prevents abuse: 10 requests/second, up to 20 burst.

**Security Headers**
```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
add_header X-Frame-Options "SAMEORIGIN";
add_header X-Content-Type-Options "nosniff";
```

**Proxy to Docker**
```nginx
location /v1/ {
    proxy_pass http://localhost:3000;
}
```
Routes API requests to Docker container on port 3000.

**pgAdmin4 Database Management**
```nginx
location /pgadmin/ {
    proxy_pass http://localhost:5050/;
}
```
Routes pgAdmin requests to container on port 5050.

## Available Routes

| Path | Destination | Purpose |
|------|-------------|---------|
| `/v1/health` | localhost:3000 | API health check |
| `/v1/*` | localhost:3000 | API endpoints |
| `/swagger.yaml` | localhost:3000 | OpenAPI specification |
| `/api/spec` | localhost:3000 | API spec endpoint |
| `/docs` | localhost:3000 | Documentation |
| `/pgadmin/` | localhost:5050 | pgAdmin4 (database GUI) |

**Production URL Examples:**
- API: `https://data01.al64.abrdns.com/v1/health`
- pgAdmin: `https://data01.al64.abrdns.com/pgadmin/`

**Development URL Examples:**
- API: `http://localhost/v1/health`
- pgAdmin: `http://localhost/pgadmin/`

## Development Configuration

**File:** `deploy/nginx/nginx.conf`

### For Local Testing

Listen on `http://localhost` (no SSL)

```bash
# Copy to Nginx config
sudo cp deploy/nginx/nginx.conf /etc/nginx/sites-available/localhost
sudo ln -s /etc/nginx/sites-available/localhost /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Test
curl http://localhost/v1/health
```

## Installation Steps

### 1. Install Nginx (if not already installed)

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install nginx

# Start and enable
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 2. Copy Configuration

```bash
# Production
sudo cp deploy/nginx/nginx.conf.production /etc/nginx/sites-available/data01.al64.abrdns.com

# Or development
sudo cp deploy/nginx/nginx.conf /etc/nginx/sites-available/localhost
```

### 3. Enable the Configuration

```bash
# Create symlink
sudo ln -s /etc/nginx/sites-available/data01.al64.abrdns.com \
           /etc/nginx/sites-enabled/data01.al64.abrdns.com

# Disable default
sudo rm /etc/nginx/sites-enabled/default
```

### 4. Verify Configuration

```bash
sudo nginx -t
# Output: nginx: configuration file test is successful
```

### 5. Reload Nginx

```bash
sudo systemctl reload nginx

# Or restart
sudo systemctl restart nginx
```

### 6. Verify It's Working

```bash
# Test endpoint
curl -k https://data01.al64.abrdns.com/v1/health

# Or through Nginx locally
curl http://localhost/v1/health

# Check status
sudo systemctl status nginx

# View access logs
tail -f /var/log/nginx/api_access.log

# View error logs
tail -f /var/log/nginx/api_error.log
```

## Configuration Files Location

```
Production:   /etc/nginx/sites-available/data01.al64.abrdns.com
Development:  /etc/nginx/sites-available/localhost
Enabled:      /etc/nginx/sites-enabled/
Logs:         /var/log/nginx/
```

## Common Tasks

### Check if Nginx is Running

```bash
sudo systemctl status nginx
ps aux | grep nginx
```

### View Current Configuration

```bash
cat /etc/nginx/nginx.conf
cat /etc/nginx/sites-enabled/data01.al64.abrdns.com
```

### Test Configuration Before Applying

```bash
sudo nginx -t
# nginx: configuration file test is successful
```

### Reload Configuration (doesn't interrupt connections)

```bash
sudo systemctl reload nginx
```

### Restart Nginx (interrupts connections)

```bash
sudo systemctl restart nginx
```

### View Logs

```bash
# Real-time access log
tail -f /var/log/nginx/api_access.log

# Real-time error log
tail -f /var/log/nginx/api_error.log

# Count requests
wc -l /var/log/nginx/api_access.log

# View last 20 requests
tail -20 /var/log/nginx/api_access.log
```

### Test Endpoints Through Nginx

```bash
# Health check
curl -k https://data01.al64.abrdns.com/v1/health

# With authentication
curl -k -H "Authorization: Bearer valid-token" \
     https://data01.al64.abrdns.com/v1/users

# Local development (API)
curl http://localhost/v1/health

# Test pgAdmin access (production)
curl -k https://data01.al64.abrdns.com/pgadmin/

# Test pgAdmin access (development)
curl http://localhost/pgadmin/
```

## Troubleshooting

### "Connection refused"

Nginx is trying to connect to port 3000, but API container isn't running.

```bash
# Check if container is running
docker ps | grep dummyapi

# Start container if needed
docker run -d --name dummyapi -p 3000:3000 ... dummyapi:latest

# Then reload Nginx
sudo systemctl reload nginx
```

### "502 Bad Gateway"

API container crashed or unreachable.

```bash
# Check container logs
docker logs dummyapi

# Check if port 3000 is listening
netstat -tlnp | grep 3000

# Restart container
docker restart dummyapi
```

### "SSL certificate problem"

Let's Encrypt certificate issue.

```bash
# Check certificate
ls -la /etc/letsencrypt/live/data01.al64.abrdns.com/

# Renew certificate
sudo certbot renew

# Check certificate expiration
sudo certbot certificates
```

### Configuration Test Failed

Syntax error in Nginx config.

```bash
# Test configuration
sudo nginx -t

# Shows specific error. Fix and retry.
```

### Can't Connect to Domain

DNS or Nginx not listening.

```bash
# Check if Nginx is listening on port 443
sudo netstat -tlnp | grep nginx

# Check DNS
nslookup data01.al64.abrdns.com

# Check firewall
sudo ufw status
sudo ufw allow 80
sudo ufw allow 443
```

### pgAdmin Not Accessible

pgAdmin container not running or not on port 5050.

```bash
# Check if pgAdmin container is running
docker ps | grep pgadmin

# Start pgAdmin container
docker run -d \
  --name pgadmin \
  -p 5050:80 \
  -e PGADMIN_DEFAULT_EMAIL=admin@example.com \
  -e PGADMIN_DEFAULT_PASSWORD=admin \
  dpage/pgadmin4

# Check if port 5050 is open
netstat -tlnp | grep 5050

# Test direct access (before Nginx proxy)
curl http://localhost:5050/

# View pgAdmin logs
docker logs pgadmin
```

If Nginx shows "502 Bad Gateway" for `/pgadmin/`:
```bash
# Verify Nginx config has pgAdmin location
grep -A 10 "location /pgadmin/" /etc/nginx/sites-enabled/data01.al64.abrdns.com

# Reload Nginx
sudo systemctl reload nginx

# Check Nginx error log
tail -f /var/log/nginx/api_error.log
```

## Deployment Workflow

```
1. Update API code
2. Git push
3. SSH to server
4. Git pull
5. Docker build & run
6. API running on port 3000
7. Nginx forwards traffic (port 443) → (port 3000)
8. Users access via https://data01.al64.abrdns.com
```

## Configuration Comparison

### Production vs Development

| Feature | Production | Development |
|---------|-----------|------------|
| Port | 443 (HTTPS) | 80 (HTTP) |
| SSL | Let's Encrypt | None |
| Domain | data01.al64.abrdns.com | localhost |
| Rate Limit | Yes (10r/s) | No |
| Security Headers | Yes | No |
| Logging | Full | Full |
| Backend | port 3000 | port 3000 |

## Monitoring

### Check Health

```bash
# Is Nginx running?
sudo systemctl is-active nginx

# How many processes?
ps aux | grep nginx | grep -v grep

# Is it listening?
sudo netstat -tlnp | grep nginx

# Can it reach backend?
curl http://localhost:3000/v1/health
```

### Monitor Logs

```bash
# Real-time monitoring
tail -f /var/log/nginx/api_access.log
tail -f /var/log/nginx/api_error.log

# Combined view
sudo tail -f /var/log/nginx/api_*.log

# Search for errors
grep "error" /var/log/nginx/api_error.log
grep "5[0-9][0-9]" /var/log/nginx/api_access.log
```

## Performance Tuning

### Worker Processes

Edit `/etc/nginx/nginx.conf`:

```nginx
worker_processes auto;  # Use all CPU cores
worker_connections 2048;  # Increase connection limit
```

Then:
```bash
sudo systemctl reload nginx
```

### Caching (Optional)

Add to `location /` block:

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m;
proxy_cache api_cache;
proxy_cache_valid 200 10m;
```

### Compression

Add to `server {}` block:

```nginx
gzip on;
gzip_types text/plain application/json;
gzip_min_length 1000;
```

## Next Steps

1. Copy appropriate config (production or development)
2. Test with `sudo nginx -t`
3. Reload Nginx
4. Test endpoint
5. Monitor logs

---

**See Also:**
- [HOW-TO-DEPLOY.md](HOW-TO-DEPLOY.md) - Deploy Docker container
- [HOW-TO-TROUBLESHOOT.md](HOW-TO-TROUBLESHOOT.md) - Common issues
