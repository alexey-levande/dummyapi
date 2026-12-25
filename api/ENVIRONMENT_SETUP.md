# Environment Variables Setup Guide

**Domain:** data01.al64.abrdns.com  
**Purpose:** Configure production environment securely  

---

## 🔐 Secure Secret Generation

### Generate JWT_SECRET (Required)

```bash
# Generate 32+ character random secret
openssl rand -base64 32

# Example output (use YOUR output, not this):
# V7f9kR2mL8pQ4bN6xJ1wC3dE5sT9uI2oA4bY6cZ8dF0jH2kL4mN6pR8sT0vW2xY4z

# Store in .env.production:
JWT_SECRET=V7f9kR2mL8pQ4bN6xJ1wC3dE5sT9uI2oA4bY6cZ8dF0jH2kL4mN6pR8sT0vW2xY4z
```

### Generate Database Password (If Using Database)

```bash
# Generate strong database password
openssl rand -base64 24

# Example output:
# a7K9m2L5n8P1q4R7s0T3u6V9w2X5y8Z1a4B7c0D3e6F9

# Store in .env.production:
DB_PASSWORD=a7K9m2L5n8P1q4R7s0T3u6V9w2X5y8Z1a4B7c0D3e6F9
```

### Generate API Key (Optional)

```bash
# Generate API key for service-to-service communication
uuidgen

# Example output:
# 550e8400-e29b-41d4-a716-446655440000

# Store in .env.production:
API_KEY=550e8400-e29b-41d4-a716-446655440000
```

---

## 📋 Complete Environment Template

### Copy and Customize

```bash
cp .env.production.template .env.production
nano .env.production
```

### Full Configuration

```env
# ============================================================================
# PRODUCTION ENVIRONMENT VARIABLES
# ============================================================================
# DO NOT commit this file to git
# Ensure .env.production is in .gitignore

# ============================================================================
# DOMAIN CONFIGURATION
# ============================================================================

# API domain name (must match DNS and SSL certificate)
DOMAIN=data01.al64.abrdns.com

# Full API base URL
API_BASE_URL=https://data01.al64.abrdns.com

# Environment
NODE_ENV=production

# API version
API_VERSION=1.0.0

# ============================================================================
# SECURITY - CRITICAL SETTINGS
# ============================================================================

# JWT Secret for token signing (Min 32 chars, change from default!)
# Generate with: openssl rand -base64 32
JWT_SECRET=your-long-random-secret-here-min-32-chars-change-this

# Token expiry time
TOKEN_EXPIRY=24h

# Enable secure cookies (HTTPS only)
SECURE_COOKIES=true

# Enable Helmet security headers
HELMET_ENABLED=true

# Enable CORS (adjust if needed)
CORS_ENABLED=true
CORS_ORIGIN=https://data01.al64.abrdns.com

# Rate limiting per IP per minute
RATE_LIMIT_API=100
RATE_LIMIT_DOCS=1000

# ============================================================================
# SSL/TLS CONFIGURATION
# ============================================================================

# SSL certificate paths (auto-configured by setup-ssl.sh)
SSL_CERT_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.crt
SSL_KEY_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.key
SSL_CHAIN_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.chain.crt

# HSTS max age (seconds, 1 year)
HSTS_MAX_AGE=31536000

# TLS versions (1.2 and 1.3 only)
TLS_MIN_VERSION=1.2

# ============================================================================
# DATABASE CONFIGURATION (Optional)
# ============================================================================

# Database host
DB_HOST=localhost

# Database port
DB_PORT=5432

# Database name
DB_NAME=video_api

# Database user
DB_USER=api_user

# Database password (Generate with: openssl rand -base64 24)
DB_PASSWORD=change-this-to-secure-password

# Connection pool size
DB_POOL_MIN=2
DB_POOL_MAX=10

# Connection timeout (ms)
DB_TIMEOUT=30000

# ============================================================================
# LOGGING CONFIGURATION
# ============================================================================

# Log level (error, warn, info, debug, trace)
LOG_LEVEL=info

# Log file path
LOG_FILE=/var/log/api/server.log

# Log format (json, combined, dev)
LOG_FORMAT=json

# Max log file size (bytes, 10MB default)
LOG_MAX_SIZE=10485760

# Max number of log files
LOG_MAX_FILES=3

# ============================================================================
# API CONFIGURATION
# ============================================================================

# API listen port (internal, behind Nginx)
API_PORT=3000

# API request timeout (ms)
API_REQUEST_TIMEOUT=30000

# Max request body size
API_MAX_BODY_SIZE=10GB

# API documentation public
API_DOCS_PUBLIC=true

# ============================================================================
# MONITORING & HEALTH CHECKS
# ============================================================================

# Prometheus metrics enabled
PROMETHEUS_ENABLED=true

# Health check interval (seconds)
HEALTH_CHECK_INTERVAL=30

# Health check timeout (seconds)
HEALTH_CHECK_TIMEOUT=5

# Liveness probe path
LIVENESS_PROBE=/v1/health

# Readiness probe path
READINESS_PROBE=/v1/ready

# ============================================================================
# PERFORMANCE TUNING
# ============================================================================

# Node.js cluster mode (not recommended with Docker)
CLUSTER_MODE=false

# Worker processes (for cluster mode)
WORKER_PROCESSES=auto

# Memory limit (Node.js, MB)
NODE_MAX_MEMORY=1024

# ============================================================================
# BACKUP & MAINTENANCE
# ============================================================================

# Backup enabled
BACKUP_ENABLED=true

# Backup interval (hours)
BACKUP_INTERVAL=24

# Backup retention (days)
BACKUP_RETENTION=30

# Backup directory
BACKUP_DIR=/var/backups/api

# ============================================================================
# THIRD-PARTY INTEGRATIONS (Optional)
# ============================================================================

# SendGrid API key (for email notifications)
# SENDGRID_API_KEY=your-sendgrid-key

# Slack webhook (for alerts)
# SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# Datadog API key (for APM)
# DATADOG_API_KEY=your-datadog-key

# ============================================================================
# DEVELOPMENT/DEBUG (Keep disabled in production)
# ============================================================================

# Debug mode (should be false in production)
DEBUG=false

# CORS allow credentials
CORS_CREDENTIALS=false

# Verbose logging (should be false in production)
VERBOSE=false

# ============================================================================
```

---

## ✅ Configuration Checklist

### Essential (Must Configure)

- [ ] `DOMAIN` - Set to `data01.al64.abrdns.com`
- [ ] `JWT_SECRET` - Generate and set unique value
- [ ] `NODE_ENV` - Set to `production`
- [ ] `SSL_CERT_PATH`, `SSL_KEY_PATH`, `SSL_CHAIN_PATH` - Verify paths after setup-ssl.sh

### Important (Strongly Recommended)

- [ ] `DB_PASSWORD` - If using database, generate secure password
- [ ] `API_BASE_URL` - Match domain exactly
- [ ] `LOG_LEVEL` - Set to `info` or `warn`
- [ ] `SECURE_COOKIES` - Keep as `true`

### Optional (Application-Specific)

- [ ] Database settings - Only if using database
- [ ] Third-party integrations - Only if needed
- [ ] Backup settings - Configure backup strategy
- [ ] Monitoring - Configure as needed

---

## 🔧 Setup Steps

### Step 1: Generate Secrets

```bash
# JWT Secret
echo "JWT_SECRET: $(openssl rand -base64 32)"

# Database Password (if needed)
echo "DB_PASSWORD: $(openssl rand -base64 24)"

# API Key (optional)
echo "API_KEY: $(uuidgen)"
```

### Step 2: Create .env.production

```bash
# Copy template if exists
cp .env.production.template .env.production

# Or create from scratch
touch .env.production
```

### Step 3: Edit Configuration

```bash
# Using nano
nano .env.production

# Using vim
vim .env.production

# Using your editor
code .env.production
```

**Update these fields:**
1. `DOMAIN=data01.al64.abrdns.com`
2. `JWT_SECRET=your-generated-secret`
3. `DB_PASSWORD=your-generated-password` (if applicable)
4. `API_BASE_URL=https://data01.al64.abrdns.com`

### Step 4: Verify Configuration

```bash
# Check file exists
ls -la .env.production

# Verify critical values are set
grep -E "DOMAIN|JWT_SECRET|NODE_ENV" .env.production

# Ensure not in git
grep ".env.production" .gitignore
```

### Step 5: Secure File Permissions

```bash
# Make file read-only for owner
chmod 600 .env.production

# Verify permissions
ls -la .env.production
# Should show: -rw------- 1 user user ... .env.production
```

---

## 🔒 Security Best Practices

### DO:
- ✓ Generate long random secrets (32+ characters)
- ✓ Store `.env.production` outside git repository
- ✓ Use restrictive file permissions (600)
- ✓ Rotate secrets regularly
- ✓ Use unique passwords per environment
- ✓ Enable HTTPS only (SECURE_COOKIES=true)
- ✓ Set log level to info or warn (not debug)
- ✓ Use strong database passwords

### DON'T:
- ✗ Commit `.env.production` to git
- ✗ Use default or simple passwords
- ✗ Share secrets in messages/emails
- ✗ Hardcode secrets in code
- ✗ Use same secret across environments
- ✗ Log sensitive data
- ✗ Enable debug mode in production
- ✗ Disable security features

---

## 📝 Secret Rotation

### Quarterly Secret Rotation

```bash
# 1. Generate new JWT_SECRET
NEW_SECRET=$(openssl rand -base64 32)
echo "New JWT_SECRET: $NEW_SECRET"

# 2. Update .env.production
nano .env.production
# Update JWT_SECRET value

# 3. Restart containers
docker-compose -f docker-compose.production.yml restart api

# 4. Test API
curl -k https://data01.al64.abrdns.com/v1/health

# 5. Update documentation
# Note rotation date in MAINTENANCE.md
```

### Database Password Rotation

```bash
# 1. Generate new password
NEW_PASS=$(openssl rand -base64 24)
echo "New DB_PASSWORD: $NEW_PASS"

# 2. Update database user password
# (Method depends on your database)

# 3. Update .env.production
nano .env.production
# Update DB_PASSWORD value

# 4. Restart containers
docker-compose -f docker-compose.production.yml restart api

# 5. Verify connection
docker-compose -f docker-compose.production.yml logs api | grep "connected"
```

---

## 🧪 Verification Commands

### Verify Environment Loaded

```bash
# Check if Docker loads environment correctly
docker-compose -f docker-compose.production.yml config | grep -i "jwt_secret\|domain"
```

### Test API with Environment

```bash
# Should return 200 OK (health check doesn't require auth)
curl -k https://data01.al64.abrdns.com/v1/health

# Should return 401 Unauthorized (requires token)
curl -k https://data01.al64.abrdns.com/v1/webcams

# Should return 200 OK (with valid token)
curl -k -H "Authorization: Bearer valid-token" \
  https://data01.al64.abrdns.com/v1/webcams
```

### Check Configuration

```bash
# View production config (redacted for security)
docker-compose -f docker-compose.production.yml config | head -50
```

---

## 🔐 Environment Security Audit

```bash
# Check if .env.production is in gitignore
grep ".env.production" .gitignore

# Verify no secrets in code
grep -r "JWT_SECRET\|password\|secret" src/ --include="*.js" | grep -v ".env"

# Check file permissions
ls -la .env.production

# Verify no env file in Docker image
grep "COPY.*\.env" Dockerfile
grep "ARG.*SECRET" Dockerfile
```

---

## 📚 Reference

**Example Values (DO NOT USE):**
- JWT_SECRET: `V7f9kR2mL8pQ4bN6xJ1wC3dE5sT9uI2oA4bY6cZ8dF0jH2kL4mN6pR8sT0vW2xY4z`
- DB_PASSWORD: `a7K9m2L5n8P1q4R7s0T3u6V9w2X5y8Z1a4B7c0D3e6F9`
- API_KEY: `550e8400-e29b-41d4-a716-446655440000`

**Always generate your own secrets!**

---

## 💾 Backup Environment

```bash
# Backup current environment (encrypted)
openssl enc -aes-256-cbc -in .env.production -out .env.production.backup.enc

# Restore from backup
openssl enc -aes-256-cbc -d -in .env.production.backup.enc -out .env.production.restored

# Store backup safely (not in git, different location)
cp .env.production.backup.enc /secure/backup/location/
```

---

**Remember:** Environment configuration is critical to security. Take time to configure it properly and keep secrets secure!
