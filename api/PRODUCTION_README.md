# Production Deployment - Quick Reference

**Domain:** data01.al64.abrdns.com  
**Environment:** Production  
**Version:** 1.0.0  

---

## 🚀 Quick Start (5 minutes)

```bash
# 1. Setup SSL Certificates
./setup-ssl.sh

# 2. Configure Environment
nano .env.production

# 3. Deploy
docker-compose -f docker-compose.production.yml up -d

# 4. Verify
curl -k https://data01.al64.abrdns.com/v1/health
```

---

## 📋 Files for Production

| File | Purpose |
|------|---------|
| `docker-compose.production.yml` | Production Docker stack |
| `.env.production` | Production configuration |
| `nginx.conf.production` | Production Nginx config |
| `setup-ssl.sh` | SSL certificate setup |
| `PRODUCTION_DEPLOYMENT.md` | Detailed deployment guide |
| `SECURITY_CHECKLIST.md` | Security requirements |

---

## 🔐 SSL Setup

```bash
# Option 1: Let's Encrypt (Recommended)
./setup-ssl.sh
# Select option 1

# Option 2: Self-Signed (Testing)
./setup-ssl.sh
# Select option 2

# Option 3: Existing Certificate
mkdir -p ssl
cp your-cert.crt ssl/data01.al64.abrdns.com.crt
cp your-key.key ssl/data01.al64.abrdns.com.key
cp your-chain.crt ssl/data01.al64.abrdns.com.chain.crt
```

---

## ⚙️ Configuration

**Edit `.env.production`:**

```bash
# Critical Settings
DOMAIN=data01.al64.abrdns.com
JWT_SECRET=your-long-random-secret-here-min-32-chars
NODE_ENV=production

# Database (if applicable)
DB_HOST=your-db-host
DB_USER=api_user
DB_PASSWORD=secure-password

# SSL Paths (must exist after setup-ssl.sh)
SSL_CERT_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.crt
SSL_KEY_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.key
SSL_CHAIN_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.chain.crt
```

---

## 🚢 Deploy

```bash
# Start services
docker-compose -f docker-compose.production.yml up -d

# Check status
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f api nginx

# Stop services
docker-compose -f docker-compose.production.yml down
```

---

## ✅ Verification

```bash
# Health check
curl -k https://data01.al64.abrdns.com/v1/health

# API specification
curl -k https://data01.al64.abrdns.com/api/spec

# Swagger UI (browser)
# https://data01.al64.abrdns.com/docs

# Test authentication
curl -k https://data01.al64.abrdns.com/v1/webcams
# Should return 401 Unauthorized

curl -k -H "Authorization: Bearer valid-token" \
  https://data01.al64.abrdns.com/v1/webcams
# Should return 200 OK
```

---

## 📊 Monitoring

```bash
# View real-time logs
docker-compose -f docker-compose.production.yml logs -f

# API logs only
docker-compose -f docker-compose.production.yml logs -f api

# Nginx logs only
docker-compose -f docker-compose.production.yml logs -f nginx

# View container stats
docker stats

# Check SSL certificate
openssl x509 -in ssl/data01.al64.abrdns.com.crt -text -noout | grep -A 2 "Validity"
```

---

## 🔒 Security

**Required:**
- [ ] Update JWT_SECRET in `.env.production`
- [ ] Change database password
- [ ] Review SECURITY_CHECKLIST.md
- [ ] Configure firewall rules
- [ ] Enable SSL certificate auto-renewal

**Commands:**
```bash
# Check security headers
curl -kI https://data01.al64.abrdns.com | grep -E "Strict|X-"

# Test SSL configuration
openssl s_client -connect data01.al64.abrdns.com:443

# Scan for vulnerabilities
docker scan video-api-prod
docker scan video-nginx-prod
```

---

## 🆘 Troubleshooting

### Certificate Issues
```bash
# Check certificate validity
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates

# Verify certificate chain
openssl verify -CAfile ssl/data01.al64.abrdns.com.chain.crt ssl/data01.al64.abrdns.com.crt
```

### Connection Issues
```bash
# Test DNS
nslookup data01.al64.abrdns.com

# Test port accessibility
curl -k https://data01.al64.abrdns.com
telnet data01.al64.abrdns.com 443
```

### Container Issues
```bash
# Full restart
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml up -d

# View detailed logs
docker-compose -f docker-compose.production.yml logs --tail=200 api
```

---

## 📞 Support URLs

| Service | URL |
|---------|-----|
| API Base | https://data01.al64.abrdns.com |
| Health | https://data01.al64.abrdns.com/v1/health |
| Docs | https://data01.al64.abrdns.com/docs |
| Spec | https://data01.al64.abrdns.com/swagger.yaml |
| Metadata | https://data01.al64.abrdns.com/api/spec |

---

## 📚 Documentation

- **Full Guide:** `PRODUCTION_DEPLOYMENT.md`
- **Security:** `SECURITY_CHECKLIST.md`
- **API Docs:** https://data01.al64.abrdns.com/docs
- **OpenAPI Spec:** https://data01.al64.abrdns.com/swagger.yaml

---

## ⚡ Quick Commands

```bash
# Deploy
docker-compose -f docker-compose.production.yml up -d

# Status
docker-compose -f docker-compose.production.yml ps

# Logs
docker-compose -f docker-compose.production.yml logs -f

# Stop
docker-compose -f docker-compose.production.yml down

# Restart
docker-compose -f docker-compose.production.yml restart api

# Update
docker-compose -f docker-compose.production.yml pull
docker-compose -f docker-compose.production.yml up -d
```

---

**Version:** 1.0.0  
**Last Updated:** 2024-12-25  
**Status:** ✅ Production Ready
