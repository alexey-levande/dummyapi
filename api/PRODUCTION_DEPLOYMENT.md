# Production Deployment Guide

## Domain: data01.al64.abrdns.com

This guide walks through deploying the Video Processing & Webcam Management API to production.

---

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have:

- [ ] Domain `data01.al64.abrdns.com` configured and pointing to your server
- [ ] Server with Docker and Docker Compose installed
- [ ] Port 80 and 443 accessible
- [ ] At least 2GB RAM and 1GB disk space
- [ ] SSH access to the server
- [ ] Database credentials (if using PostgreSQL)
- [ ] Email for Let's Encrypt SSL certificates

---

## 🔐 Step 1: Prepare SSL Certificates

### Option A: Let's Encrypt (Recommended)

```bash
# Make setup script executable
chmod +x setup-ssl.sh

# Run SSL setup
./setup-ssl.sh

# Select option 1 for Let's Encrypt
# Enter your email when prompted
```

**Requirements:**
- Port 80 must be accessible
- DNS must be pointing to your server
- Email for Let's Encrypt notifications

**Benefits:**
- Free SSL certificates
- Automatic renewal every 90 days
- Browser-trusted certificates

### Option B: Existing Certificate

```bash
# Create ssl directory
mkdir -p ssl

# Copy your certificates
cp your-certificate.crt ssl/data01.al64.abrdns.com.crt
cp your-private-key.key ssl/data01.al64.abrdns.com.key
cp your-chain.crt ssl/data01.al64.abrdns.com.chain.crt

# Set permissions
chmod 644 ssl/*.crt
chmod 600 ssl/*.key
```

### Option C: Self-Signed (Development Only)

```bash
# Run SSL setup
./setup-ssl.sh

# Select option 2 for self-signed
# Valid for 365 days
```

**Warning:** Self-signed certificates show browser warnings. Only use for testing.

---

## ⚙️ Step 2: Configure Environment

Edit `.env.production` with your settings:

```bash
nano .env.production
```

**Critical Variables:**

```env
# Domain (must match your certificate)
DOMAIN=data01.al64.abrdns.com
API_BASE_URL=https://data01.al64.abrdns.com

# JWT Secret (CHANGE THIS!)
JWT_SECRET=your-very-long-random-secret-key-here-change-me

# Database (if using PostgreSQL)
DB_HOST=your-db-host
DB_USER=api_user
DB_PASSWORD=your-secure-password

# SSL Paths (must exist after setup-ssl.sh)
SSL_CERT_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.crt
SSL_KEY_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.key
SSL_CHAIN_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.chain.crt
```

**Security Tips:**
- Never commit `.env.production` to git
- Use strong, random JWT_SECRET (min 32 characters)
- Change database password from default
- Use environment-specific secrets

---

## 🗂️ Step 3: Verify Files

Ensure all production files exist:

```bash
# Check required files
ls -la .env.production
ls -la docker-compose.production.yml
ls -la nginx.conf.production
ls -la setup-ssl.sh

# Check SSL directory
ls -la ssl/
# Should show:
# - data01.al64.abrdns.com.crt
# - data01.al64.abrdns.com.key
# - data01.al64.abrdns.com.chain.crt
```

---

## 📦 Step 4: Deploy

### First Time Deployment

```bash
# Create ssl directory
mkdir -p ssl

# Setup SSL certificates
./setup-ssl.sh

# Start production stack
docker-compose -f docker-compose.production.yml up -d

# Check status
docker-compose -f docker-compose.production.yml ps

# View logs
docker-compose -f docker-compose.production.yml logs -f api
docker-compose -f docker-compose.production.yml logs -f nginx
```

### Verify Deployment

```bash
# Check health (may show certificate warning with self-signed)
curl -k https://data01.al64.abrdns.com/v1/health

# Check API spec
curl -k https://data01.al64.abrdns.com/api/spec | jq

# Check Swagger UI
# Open in browser: https://data01.al64.abrdns.com/docs
```

### Update Existing Deployment

```bash
# Pull latest changes
git pull origin main

# Rebuild images
docker-compose -f docker-compose.production.yml build --no-cache

# Stop old containers
docker-compose -f docker-compose.production.yml down

# Start new containers
docker-compose -f docker-compose.production.yml up -d

# View logs
docker-compose -f docker-compose.production.yml logs -f
```

---

## 🔍 Step 5: Monitoring & Verification

### Health Checks

```bash
# API Health
curl -k https://data01.al64.abrdns.com/v1/health

# Nginx Status
docker-compose -f docker-compose.production.yml exec nginx nginx -t

# API Status
docker-compose -f docker-compose.production.yml exec api curl http://localhost:3000/v1/health

# View Logs
docker-compose -f docker-compose.production.yml logs --tail=100 api
docker-compose -f docker-compose.production.yml logs --tail=100 nginx
```

### Monitor Performance

```bash
# CPU and Memory
docker stats

# Disk Usage
docker system df

# Log Rotation
# Logs are automatically rotated (max-size: 10m, max-file: 3)
```

---

## 🔒 Step 6: Security Hardening

### Update Nginx Security Headers

Already configured in `nginx.conf.production`:
- ✓ HSTS (Strict-Transport-Security)
- ✓ Content-Security-Policy ready
- ✓ X-Content-Type-Options
- ✓ X-Frame-Options
- ✓ X-XSS-Protection

### Rate Limiting

Configured in `nginx.conf.production`:
- API endpoints: 100 requests/minute
- Documentation: 1000 requests/minute
- Video downloads: Burst limit

### Firewall Rules

```bash
# Allow HTTPS
sudo ufw allow 443

# Allow HTTP (for Let's Encrypt renewal)
sudo ufw allow 80

# Allow SSH
sudo ufw allow 22

# Enable firewall
sudo ufw enable
```

### Docker Security

```bash
# Scan for vulnerabilities
docker scan video-api-prod
docker scan video-nginx-prod

# Update images regularly
docker-compose pull
docker-compose up -d
```

---

## 📊 Step 7: Logging & Monitoring

### Log Locations

```bash
# Nginx access logs
docker-compose -f docker-compose.production.yml exec nginx tail -f /var/log/nginx/api_access.log

# Nginx error logs
docker-compose -f docker-compose.production.yml exec nginx tail -f /var/log/nginx/api_error.log

# API logs
docker-compose -f docker-compose.production.yml exec api tail -f /var/log/api/server.log
```

### Log Rotation

Logs are automatically rotated:
- Max file size: 10MB
- Max files kept: 3
- Configuration in `docker-compose.production.yml`

### Setup Centralized Logging (Optional)

Add to `docker-compose.production.yml`:

```yaml
  # ELK Stack (optional)
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:latest
    environment:
      discovery.type: single-node
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data

  kibana:
    image: docker.elastic.co/kibana/kibana:latest
    ports:
      - "5601:5601"
```

---

## 🔄 Step 8: Maintenance

### Regular Tasks

**Daily:**
- Monitor logs: `docker-compose logs -f`
- Check health: `curl https://data01.al64.abrdns.com/v1/health`

**Weekly:**
- Review logs for errors
- Check disk usage: `docker system df`
- Verify SSL certificate expiry

**Monthly:**
- Update images: `docker-compose pull && docker-compose up -d`
- Review security settings
- Test backup/restore procedures

**Quarterly:**
- Security audit
- Performance review
- Plan upgrades

### Backup Strategy

```bash
# Backup configuration
tar -czf backup-config-$(date +%Y%m%d).tar.gz \
    .env.production \
    nginx.conf.production \
    docker-compose.production.yml \
    ssl/

# Backup volumes
docker run --rm \
    -v video-network_api_logs:/data \
    -v $(pwd)/backups:/backup \
    alpine tar czf /backup/api-logs-$(date +%Y%m%d).tar.gz -C /data .

# Store backups securely
mv backup-*.tar.gz /secure/backup/location/
```

### Restore from Backup

```bash
# Restore configuration
tar -xzf backup-config-20240101.tar.gz

# Restore volumes
docker run --rm \
    -v video-network_api_logs:/data \
    -v $(pwd)/backups:/backup \
    alpine tar xzf /backup/api-logs-20240101.tar.gz -C /data

# Restart services
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml up -d
```

---

## 🆘 Troubleshooting

### Certificate Issues

```bash
# Check certificate validity
openssl x509 -in ssl/data01.al64.abrdns.com.crt -text -noout

# Verify certificate chain
openssl verify -CAfile ssl/data01.al64.abrdns.com.chain.crt ssl/data01.al64.abrdns.com.crt

# Check expiry date
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates
```

### Connection Issues

```bash
# Test DNS
nslookup data01.al64.abrdns.com

# Test port accessibility
curl -k https://data01.al64.abrdns.com
wget --spider -S https://data01.al64.abrdns.com
telnet data01.al64.abrdns.com 443
```

### Container Issues

```bash
# Check container status
docker-compose -f docker-compose.production.yml ps

# View detailed logs
docker-compose -f docker-compose.production.yml logs --tail=200 api
docker-compose -f docker-compose.production.yml logs --tail=200 nginx

# Restart services
docker-compose -f docker-compose.production.yml restart api
docker-compose -f docker-compose.production.yml restart nginx

# Full restart
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml up -d
```

### Database Connection

```bash
# Test database connectivity
docker-compose -f docker-compose.production.yml exec api \
    psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT 1"

# Check database logs
docker-compose logs db
```

---

## 📞 Support & Monitoring URLs

After deployment, access your API at:

| Resource | URL |
|----------|-----|
| **API Base** | https://data01.al64.abrdns.com |
| **Health Check** | https://data01.al64.abrdns.com/v1/health |
| **Swagger UI** | https://data01.al64.abrdns.com/docs |
| **API Spec** | https://data01.al64.abrdns.com/swagger.yaml |
| **Metadata** | https://data01.al64.abrdns.com/api/spec |

---

## 🎯 Performance Optimization

### Nginx Tuning

Already configured:
- ✓ Gzip compression (level 6)
- ✓ Caching headers for static files
- ✓ Connection pooling
- ✓ Buffer optimization
- ✓ Rate limiting

### API Tuning

Consider adding:
- Database connection pooling
- Redis caching for responses
- API request caching
- Async job processing

### Monitoring Tools

Recommended:
- **Prometheus** - Metrics collection
- **Grafana** - Visualization
- **AlertManager** - Alerting
- **ELK Stack** - Log aggregation

---

## ✅ Post-Deployment Checklist

After successful deployment:

- [ ] SSL certificate installed and working
- [ ] All endpoints accessible via HTTPS
- [ ] Health check returning 200
- [ ] Swagger UI loading
- [ ] API responding to authenticated requests
- [ ] Logs being collected properly
- [ ] Rate limiting working
- [ ] Security headers present
- [ ] Certificate renewal configured (Let's Encrypt)
- [ ] Backups in place
- [ ] Monitoring configured
- [ ] Team notified

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/)
- [Let's Encrypt Guide](https://letsencrypt.org/docs/)
- [SSL/TLS Best Practices](https://mozilla.github.io/server-side-tls/ssl-config-generator/)
- [Express.js Production](https://expressjs.com/en/advanced/best-practice-performance.html)

---

## 🎉 Deployment Complete!

Your Video Processing & Webcam Management API is now running in production at:

**https://data01.al64.abrdns.com**

**Next Steps:**
1. Test all endpoints with valid authentication
2. Configure monitoring and alerting
3. Set up backup procedures
4. Document API access for team members
5. Plan scaling strategy

For issues or support, check logs:
```bash
docker-compose -f docker-compose.production.yml logs -f
```

---

**Last Updated:** 2024-12-25
**Version:** 1.0.0
**Status:** Production Ready ✅
