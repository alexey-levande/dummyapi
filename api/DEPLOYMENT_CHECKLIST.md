# PRODUCTION DEPLOYMENT CHECKLIST

**Domain:** data01.al64.abrdns.com  
**Project:** Video Processing & Webcam Management API  
**Version:** 1.0.0  
**Date:** 2024-12-25  

---

## 📋 Pre-Deployment Checklist (Complete BEFORE deployment)

### Infrastructure & Network

- [ ] Server provisioned and accessible
- [ ] Domain `data01.al64.abrdns.com` registered
- [ ] DNS A record pointing to server IP
- [ ] Firewall configured to allow ports 80, 443, 22
- [ ] Server has sufficient resources (2+ CPU, 2+ GB RAM)
- [ ] Internet connectivity verified
- [ ] NTP time sync configured (for Let's Encrypt)

**Verification:**
```bash
nslookup data01.al64.abrdns.com
ping data01.al64.abrdns.com
sudo ufw status
df -h
free -h
```

---

### Docker & Dependencies

- [ ] Docker installed (version 20+)
- [ ] Docker Compose installed (version 2+)
- [ ] Docker daemon running
- [ ] Sufficient disk space (50+ GB recommended)
- [ ] No port conflicts (80, 443, 3000)

**Verification:**
```bash
docker --version
docker-compose --version
docker ps
netstat -tlnp | grep -E "80|443|3000"
df -h /var
```

---

### Code & Files

- [ ] Repository cloned/downloaded
- [ ] All files present in `/mnt/c/al/Projects/Study/ai/dummyapi/`
- [ ] Verify file structure:
  - [ ] `server.js` - Express API
  - [ ] `swagger.yaml` - API specification
  - [ ] `Dockerfile` - Container definition
  - [ ] `docker-compose.production.yml` - Production orchestration
  - [ ] `nginx.conf.production` - Web server config
  - [ ] `.env.production` - Environment variables
  - [ ] `setup-ssl.sh` - SSL setup script
  - [ ] Documentation files (*.md)

**Verification:**
```bash
cd /mnt/c/al/Projects/Study/ai/dummyapi/
ls -la | grep -E "server.js|docker-compose|nginx.conf|setup-ssl"
```

---

### SSL/TLS Setup

- [ ] `setup-ssl.sh` is executable: `chmod +x setup-ssl.sh`
- [ ] SSL certificate setup ready
- [ ] Email for Let's Encrypt prepared (if using option 1)
- [ ] `ssl/` directory will be created by setup-ssl.sh

**Preparation:**
```bash
chmod +x setup-ssl.sh
./setup-ssl.sh
# Choose option 1 (Let's Encrypt) or 2 (Self-signed for testing)
```

---

### Environment Configuration

- [ ] `.env.production` exists in project root
- [ ] All critical variables configured:

```bash
# Check configuration
grep -E "^DOMAIN=|^JWT_SECRET=|^NODE_ENV=" .env.production
```

**Required Variables:**
- [ ] `DOMAIN=data01.al64.abrdns.com`
- [ ] `JWT_SECRET=<32+ char random string>` (Generated with: `openssl rand -base64 32`)
- [ ] `NODE_ENV=production`
- [ ] `API_BASE_URL=https://data01.al64.abrdns.com`
- [ ] `SSL_CERT_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.crt`
- [ ] `SSL_KEY_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.key`
- [ ] `SSL_CHAIN_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.chain.crt`

**Additional Configuration (if applicable):**
- [ ] Database credentials (if using DB)
- [ ] API keys and tokens
- [ ] Third-party service credentials

**Verification:**
```bash
# Generate JWT_SECRET if not done
echo "JWT_SECRET=$(openssl rand -base64 32)"

# Edit configuration
nano .env.production

# Verify critical settings
grep -E "DOMAIN|JWT_SECRET|NODE_ENV|SSL_" .env.production

# Secure permissions
chmod 600 .env.production
ls -la .env.production  # Should show: -rw------- 1 owner owner
```

---

### Security Audit

- [ ] `.env.production` NOT in git repository
- [ ] No hardcoded secrets in code
- [ ] No default credentials used
- [ ] Security headers configured (in nginx.conf.production)
- [ ] Rate limiting configured (in nginx.conf.production)
- [ ] HTTPS enforced
- [ ] Certificate auto-renewal configured

**Verification:**
```bash
# Check if .env.production is in .gitignore
grep ".env.production" .gitignore

# Search for hardcoded secrets
grep -r "password\|secret\|key" src/ --include="*.js" 2>/dev/null | head -5

# Verify nginx security headers
grep -E "add_header|ssl_protocols|ssl_ciphers" nginx.conf.production | head -10
```

---

### Documentation Review

- [ ] Read `PRODUCTION_README.md` - Quick reference
- [ ] Read `PRODUCTION_DEPLOYMENT.md` - Detailed guide
- [ ] Read `SECURITY_CHECKLIST.md` - Security requirements
- [ ] Read `ENVIRONMENT_SETUP.md` - Configuration guide
- [ ] Read `OPERATIONS.md` - Operations procedures
- [ ] Review API documentation at `/docs` endpoint

---

## 🚀 Deployment Steps

### Step 1: Final Verification (5 minutes)

```bash
# Navigate to project directory
cd /mnt/c/al/Projects/Study/ai/dummyapi/

# Verify file structure
ls -la | grep -E "\.production|\.sh|\.yaml"

# Verify environment
cat .env.production | grep -E "^DOMAIN=|^NODE_ENV="

# Verify SSL certificates
ls -la ssl/ 2>/dev/null || echo "SSL directory doesn't exist yet - will be created by setup-ssl.sh"

# Check Docker
docker ps
docker-compose version
```

**Expected Output:**
- Files present: `docker-compose.production.yml`, `nginx.conf.production`, `.env.production`
- DOMAIN: `data01.al64.abrdns.com`
- NODE_ENV: `production`
- Docker and docker-compose available

---

### Step 2: Deploy Services (10 minutes)

```bash
# Start services
docker-compose -f docker-compose.production.yml up -d

# View startup progress
docker-compose -f docker-compose.production.yml logs -f

# Wait for services to stabilize (2-3 minutes)
sleep 10
docker-compose -f docker-compose.production.yml ps

# View final logs
docker-compose -f docker-compose.production.yml logs --tail=50
```

**Expected Output:**
```
SERVICE             STATUS              PORTS
video-api-prod      Up (health: starting)   3000/tcp
video-nginx-prod    Up (health: starting)   0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
video-certbot-prod  Up (healthy)       
```

---

### Step 3: Verify Deployment (10 minutes)

#### Health Check

```bash
# Health endpoint (public, no auth required)
curl -k https://data01.al64.abrdns.com/v1/health

# Expected: {"status":"ok","timestamp":"..."}
```

#### API Documentation

```bash
# Should load Swagger UI
curl -k https://data01.al64.abrdns.com/docs

# Should return API specification
curl -k https://data01.al64.abrdns.com/swagger.yaml | head -20
```

#### Authentication Testing

```bash
# Should return 401 Unauthorized (no token)
curl -k https://data01.al64.abrdns.com/v1/webcams

# Should return 200 OK (with valid token)
curl -k -H "Authorization: Bearer valid-token" \
  https://data01.al64.abrdns.com/v1/webcams
```

#### SSL/TLS Verification

```bash
# Check certificate
openssl s_client -connect data01.al64.abrdns.com:443 -showcerts

# Should show:
# - Certificate from Let's Encrypt or your CA
# - Subject: CN=data01.al64.abrdns.com
# - Issuer: Let's Encrypt or your CA
# - Valid dates

# Verify certificate dates
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates

# Expected:
# notBefore=... (past date)
# notAfter=... (future date, typically 90 days)
```

#### HTTP Redirect

```bash
# Should redirect to HTTPS
curl -kL -I http://data01.al64.abrdns.com/v1/health

# Should see:
# HTTP/1.1 301 Moved Permanently
# Location: https://data01.al64.abrdns.com/...
```

#### Security Headers

```bash
# Should show security headers
curl -kI https://data01.al64.abrdns.com/v1/health

# Should see:
# Strict-Transport-Security: max-age=31536000
# X-Content-Type-Options: nosniff
# X-Frame-Options: SAMEORIGIN
# X-XSS-Protection: 1; mode=block
```

#### Rate Limiting

```bash
# Send multiple requests quickly
for i in {1..5}; do
  curl -s -k https://data01.al64.abrdns.com/v1/health | grep status
done

# Should see successful responses (rate limit is 100/min, so 5 is fine)
```

#### Container Logs

```bash
# API logs should show successful requests
docker-compose -f docker-compose.production.yml logs api --tail=20

# Nginx logs should show requests
docker-compose -f docker-compose.production.yml logs nginx --tail=20

# No ERROR or CRITICAL messages
docker-compose -f docker-compose.production.yml logs --tail=50 | grep -i "error\|critical"
```

---

## ✅ Post-Deployment Verification

### Checklist

- [ ] Container health status: `Up (healthy)`
- [ ] Health endpoint responds: 200 OK
- [ ] API documentation loads
- [ ] Authentication working (401 without token, 200 with token)
- [ ] HTTPS working (certificate valid)
- [ ] HTTP redirects to HTTPS
- [ ] Security headers present
- [ ] No ERROR messages in logs
- [ ] Rate limiting functional
- [ ] All 5+ endpoints responding correctly
- [ ] SSL certificate auto-renewal configured

**Run Verification Script:**

```bash
# Create verification script
cat > verify-deployment.sh << 'EOF'
#!/bin/bash
set -e

DOMAIN="data01.al64.abrdns.com"
API_URL="https://$DOMAIN"

echo "=== DEPLOYMENT VERIFICATION ==="
echo "Domain: $DOMAIN"
echo "Timestamp: $(date)"
echo

# 1. Health check
echo "✓ Testing health endpoint..."
curl -s -k "$API_URL/v1/health" | head -20
echo -e "\n"

# 2. API documentation
echo "✓ Testing API documentation..."
curl -s -k "$API_URL/docs" | head -5
echo -e "\n"

# 3. Authentication test
echo "✓ Testing authentication (should fail)..."
curl -s -k -w "\nStatus: %{http_code}\n" "$API_URL/v1/webcams" | tail -2
echo

echo "✓ Testing authentication (should succeed)..."
curl -s -k -w "\nStatus: %{http_code}\n" \
  -H "Authorization: Bearer valid-token" \
  "$API_URL/v1/webcams" | tail -2
echo

# 4. SSL certificate
echo "✓ Checking SSL certificate..."
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates
echo

# 5. Container status
echo "✓ Container status:"
docker-compose -f docker-compose.production.yml ps
echo

# 6. Security headers
echo "✓ Security headers:"
curl -s -k -I "$API_URL/v1/health" | grep -E "Strict|X-" | head -5
echo

echo "=== VERIFICATION COMPLETE ==="
EOF

chmod +x verify-deployment.sh
./verify-deployment.sh
```

---

## 🔐 Security Post-Deployment

- [ ] Review SECURITY_CHECKLIST.md completely
- [ ] Enable firewall rules (if not already done)
- [ ] Configure automated backups
- [ ] Enable monitoring and alerts
- [ ] Setup log aggregation (optional)
- [ ] Review access logs for anomalies
- [ ] Test intrusion detection (if available)
- [ ] Document security baseline

**Commands:**

```bash
# Enable firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# Check firewall
sudo ufw status

# Monitor for suspicious activity
docker-compose -f docker-compose.production.yml logs nginx | grep "401\|403\|429"
```

---

## 📊 Post-Deployment Monitoring Setup

### Logging

```bash
# View API logs
docker-compose -f docker-compose.production.yml logs -f api

# View Nginx logs
docker-compose -f docker-compose.production.yml logs -f nginx

# View all logs
docker-compose -f docker-compose.production.yml logs -f
```

### Alerts Setup (Recommended)

- [ ] Setup container crash alerts
- [ ] Setup SSL certificate expiry alerts (60 days before)
- [ ] Setup error rate alerts (> 5%)
- [ ] Setup disk space alerts (< 10% free)
- [ ] Setup memory usage alerts (> 85%)
- [ ] Setup CPU usage alerts (> 80%)

---

## 📚 Documentation & Knowledge Transfer

- [ ] All documentation files reviewed
- [ ] Team trained on operational procedures
- [ ] Incident response procedures documented
- [ ] On-call rotation established
- [ ] Contact information updated
- [ ] Disaster recovery plan created
- [ ] Regular maintenance schedule created

---

## 🎓 Important URLs & Contacts

### API Endpoints

| Endpoint | Purpose |
|----------|---------|
| https://data01.al64.abrdns.com | API Base |
| https://data01.al64.abrdns.com/v1/health | Health Check |
| https://data01.al64.abrdns.com/docs | Swagger UI |
| https://data01.al64.abrdns.com/swagger.yaml | OpenAPI Spec |

### Key Files

| File | Purpose |
|------|---------|
| PRODUCTION_README.md | Quick reference |
| PRODUCTION_DEPLOYMENT.md | Detailed guide |
| SECURITY_CHECKLIST.md | Security requirements |
| ENVIRONMENT_SETUP.md | Configuration guide |
| OPERATIONS.md | Operational procedures |
| PRODUCTION_SETUP_COMPLETE.txt | Setup summary |

### Support Contacts

- **On-Call Engineer:** [Name/Phone]
- **Security Team:** [Contact Info]
- **System Administrator:** [Contact Info]
- **Emergency Line:** [Phone Number]

---

## ⚡ Quick Reference Commands

```bash
# View status
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f

# Restart
docker-compose -f docker-compose.production.yml restart

# Stop
docker-compose -f docker-compose.production.yml down

# Health check
curl -k https://data01.al64.abrdns.com/v1/health

# View detailed config
docker-compose -f docker-compose.production.yml config
```

---

## 🆘 If Something Goes Wrong

### Emergency Contacts
- Call: [Emergency number]
- Email: [Emergency email]
- Slack: [Slack channel]

### Quick Troubleshooting

**Container won't start:**
```bash
docker-compose -f docker-compose.production.yml logs api
# Check SSL certificates exist
# Check .env.production variables
# Check port availability
```

**Certificate error:**
```bash
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates
./setup-ssl.sh  # Regenerate if needed
```

**Connection timeout:**
```bash
nslookup data01.al64.abrdns.com
netstat -tlnp | grep 443
# Check DNS, firewall, and port accessibility
```

---

## ✍️ Sign-Off

**Deployment Completed By:** ___________________  
**Date:** ___________________  
**Time:** ___________________  

**Verified By:** ___________________  
**Date:** ___________________  

**Notes:**
```
_____________________________________________________________________________
_____________________________________________________________________________
_____________________________________________________________________________
```

---

## 📋 Final Checklist

### All Verification Items Complete?

- [ ] Infrastructure ready
- [ ] Docker installed and running
- [ ] Code deployed
- [ ] SSL certificates installed
- [ ] Environment configured
- [ ] Deployment successful
- [ ] All endpoints verified
- [ ] Security baseline established
- [ ] Documentation reviewed
- [ ] Team trained
- [ ] Monitoring configured
- [ ] Backups configured
- [ ] On-call rotation ready

### Status: ☐ READY FOR PRODUCTION ☐ NOT READY

**If NOT READY, describe issues:**
```
_____________________________________________________________________________
_____________________________________________________________________________
```

---

**Version:** 1.0.0  
**Last Updated:** 2024-12-25  
**Next Review:** [30 days from deployment]

---

## 🎉 Congratulations!

Your production deployment is now live and ready for use.

**What's Running:**
- ✅ Express.js API (3000)
- ✅ Nginx Reverse Proxy (80, 443)
- ✅ Certbot SSL Auto-Renewal
- ✅ Health Checks & Monitoring
- ✅ Security Headers & Rate Limiting

**Next Steps:**
1. Monitor logs daily
2. Test backups weekly
3. Review security monthly
4. Update dependencies quarterly
5. Rotate secrets annually

Good luck! 🚀
