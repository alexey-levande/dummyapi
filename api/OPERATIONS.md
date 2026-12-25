# Production Operations & Maintenance Guide

**Domain:** data01.al64.abrdns.com  
**Environment:** Production  
**Version:** 1.0.0  

---

## 🚀 Daily Operations

### Morning Health Check (5 minutes)

```bash
# 1. Check container status
docker-compose -f docker-compose.production.yml ps

# Expected output:
# STATUS: Up with health check running

# 2. Verify API is responding
curl -k https://data01.al64.abrdns.com/v1/health

# Expected: {"status":"ok","timestamp":"..."}

# 3. Check resource usage
docker stats --no-stream

# 4. Review recent errors
docker-compose -f docker-compose.production.yml logs --since 1h api | grep -i error

# 5. Verify SSL certificate
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates
```

### Monitor Performance

```bash
# Real-time monitoring
docker-compose -f docker-compose.production.yml logs -f api

# CPU/Memory trend
docker stats

# Check for memory leaks (should be stable)
watch docker stats

# Network traffic
# (Use cloud provider's monitoring dashboard)
```

---

## 🔧 Maintenance Tasks

### Weekly Maintenance (1 hour)

**Monday or Friday (Low Traffic Day)**

```bash
# 1. Update Docker images
echo "Pulling latest images..."
docker-compose -f docker-compose.production.yml pull

# 2. Review logs for patterns
echo "Checking error patterns..."
docker-compose -f docker-compose.production.yml logs --since 7d api | grep -i error | head -20

# 3. Check disk space
echo "Disk usage:"
df -h

# 4. Verify backups
echo "Checking backups..."
ls -lh /var/backups/api/ 2>/dev/null || echo "Backup directory not found"

# 5. Test SSL certificate expiry
echo "Certificate expiry:"
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates

# 6. Update dependencies
echo "Checking for security updates..."
docker-compose -f docker-compose.production.yml pull
```

### Monthly Maintenance (2 hours)

**First Friday of month**

```bash
# 1. Full security audit
echo "Running security scan..."
docker scan video-api-prod
docker scan video-nginx-prod

# 2. Database maintenance (if applicable)
# - Vacuum and analyze tables
# - Reindex if necessary
# - Check database size
# (Commands depend on your database)

# 3. Log cleanup
echo "Rotating old logs..."
find ./nginx_logs -type f -mtime +90 -delete
find ./api_logs -type f -mtime +90 -delete

# 4. Test disaster recovery
echo "Testing backup/restore..."
# See "Backup & Restore" section below

# 5. Performance review
echo "Review performance metrics:"
# - Check CPU/Memory trends
# - Review rate limiting hits
# - Analyze API response times

# 6. Update documentation
echo "Updating operational docs..."
# Note any changes or issues discovered
```

### Quarterly Maintenance (4 hours)

**First business day of quarter**

```bash
# 1. Major version updates
echo "Checking for major updates..."
docker pull node:18-alpine
docker pull nginx:alpine

# 2. Full security review
# - Review firewall rules
# - Check SSH access logs
# - Audit user permissions
# - Review network configuration

# 3. Rotate secrets
echo "Rotating secrets..."
# See ENVIRONMENT_SETUP.md for secret rotation procedure

# 4. Penetration testing
echo "Consider running penetration tests..."

# 5. Disaster recovery drill
echo "Full DR drill (if environment available)..."

# 6. Update compliance documentation
echo "Update compliance checklists..."
```

---

## 📊 Monitoring & Alerts

### Setup Basic Monitoring

```bash
# Monitor key metrics
watch -n 5 'docker stats --no-stream'

# Monitor logs
docker-compose -f docker-compose.production.yml logs -f --since 1m

# Monitor health endpoint
watch -n 30 'curl -s -k https://data01.al64.abrdns.com/v1/health | jq'
```

### Common Alert Thresholds

| Metric | Threshold | Action |
|--------|-----------|--------|
| CPU Usage | > 80% | Scale or optimize |
| Memory Usage | > 85% | Restart containers |
| Disk Space | < 10% free | Clean logs/backups |
| Error Rate | > 5% | Investigate logs |
| Response Time | > 2s | Check database |
| SSL Cert Expiry | < 30 days | Renew certificate |
| Container Down | Any | Investigate/restart |

---

## 🔄 Scaling & Performance

### Monitor Performance Metrics

```bash
# API response times
docker-compose -f docker-compose.production.yml logs api | grep "ms" | tail -20

# Rate limiting hits
docker-compose -f docker-compose.production.yml logs nginx | grep "429" | wc -l

# Error rate
docker-compose -f docker-compose.production.yml logs api | grep -c "ERROR"

# Request count (last 1h)
docker-compose -f docker-compose.production.yml logs --since 1h nginx | wc -l
```

### Optimize Performance

```bash
# 1. Enable Nginx caching
# Already configured in nginx.conf.production

# 2. Enable Gzip compression
# Already configured in nginx.conf.production

# 3. Optimize database queries
# Review slow query logs

# 4. Add CDN for static assets
# Configure upstream in nginx.conf.production

# 5. Horizontal scaling (Advanced)
# - Setup load balancer
# - Run multiple API instances
# - Configure health checks
```

---

## 💾 Backup & Restore

### Automated Backups

The system is configured to backup:
- Application logs
- SSL certificates
- Configuration files
- Database (if applicable)

**Location:** `/var/backups/api/`

### Manual Backup

```bash
# Create backup directory
mkdir -p backups/$(date +%Y-%m-%d)

# Backup SSL certificates
cp -r ssl/ backups/$(date +%Y-%m-%d)/

# Backup configuration
cp .env.production backups/$(date +%Y-%m-%d)/
cp docker-compose.production.yml backups/$(date +%Y-%m-%d)/
cp nginx.conf.production backups/$(date +%Y-%m-%d)/

# Backup database (if applicable)
# docker exec <db-container> pg_dump -U <user> <db> > backups/$(date +%Y-%m-%d)/database.sql

# Compress backup
tar -czf backup-$(date +%Y-%m-%d).tar.gz backups/$(date +%Y-%m-%d)/

# Verify backup
tar -tzf backup-$(date +%Y-%m-%d).tar.gz | head

# Store securely (off-site recommended)
# scp backup-$(date +%Y-%m-%d).tar.gz backup-server:/secure/location/
```

### Restore from Backup

```bash
# 1. Stop services
docker-compose -f docker-compose.production.yml down

# 2. Extract backup
tar -xzf backup-YYYY-MM-DD.tar.gz

# 3. Restore files
cp backups/YYYY-MM-DD/ssl/* ssl/
cp backups/YYYY-MM-DD/.env.production .
cp backups/YYYY-MM-DD/docker-compose.production.yml .

# 4. Restore database (if applicable)
# docker exec -i <db-container> psql -U <user> <db> < backups/YYYY-MM-DD/database.sql

# 5. Restart services
docker-compose -f docker-compose.production.yml up -d

# 6. Verify
curl -k https://data01.al64.abrdns.com/v1/health
```

---

## 🆘 Troubleshooting

### API Container Won't Start

```bash
# View detailed logs
docker-compose -f docker-compose.production.yml logs api --tail=50

# Common issues:
# 1. Port already in use
netstat -tlnp | grep 3000

# 2. Environment variables missing
docker-compose -f docker-compose.production.yml config | grep -E "JWT|DOMAIN"

# 3. SSL certificates missing
ls -la ssl/

# 4. Memory issues
docker stats api
docker inspect video-api-prod | grep Memory
```

### High CPU Usage

```bash
# Identify processes
docker top video-api-prod

# Check for memory leaks
docker stats --no-stream video-api-prod

# Review logs for errors
docker-compose -f docker-compose.production.yml logs api | grep -i error

# Restart container
docker-compose -f docker-compose.production.yml restart api

# Monitor after restart
watch docker stats video-api-prod
```

### High Memory Usage

```bash
# Check memory limit
docker inspect video-api-prod | grep Memory

# Increase memory limit
# Edit docker-compose.production.yml:
# deploy:
#   resources:
#     limits:
#       memory: 2G  # Increase from 1G if needed

# Restart with new limits
docker-compose -f docker-compose.production.yml down
docker-compose -f docker-compose.production.yml up -d

# Monitor
docker stats video-api-prod
```

### SSL Certificate Issues

```bash
# Check certificate validity
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -text

# Check expiry
openssl x509 -in ssl/data01.al64.abrdns.com.crt -noout -dates

# Verify certificate chain
openssl verify -CAfile ssl/data01.al64.abrdns.com.chain.crt ssl/data01.al64.abrdns.com.crt

# Manual renewal
docker-compose -f docker-compose.production.yml exec certbot certbot renew

# Reload nginx after certificate renewal
docker-compose -f docker-compose.production.yml exec nginx nginx -s reload
```

### High Error Rate

```bash
# Check error patterns
docker-compose -f docker-compose.production.yml logs --since 1h api | grep -i error | sort | uniq -c

# Check API health
curl -k https://data01.al64.abrdns.com/v1/health

# Review rate limiting
docker-compose -f docker-compose.production.yml logs nginx | grep "429" | head -10

# Check database connectivity
docker-compose -f docker-compose.production.yml logs api | grep -i "connect\|database"

# Restart containers if needed
docker-compose -f docker-compose.production.yml restart
```

---

## 📋 Operational Checklists

### Daily Checklist

```
☐ Check container status (docker-compose ps)
☐ Verify API health (curl health endpoint)
☐ Check error logs
☐ Verify CPU/Memory usage
☐ No critical alerts
☐ Document any issues
```

### Weekly Checklist

```
☐ Update container images (docker-compose pull)
☐ Review security logs
☐ Test backup procedure
☐ Check SSL certificate expiry
☐ Verify firewall rules
☐ Update documentation
```

### Monthly Checklist

```
☐ Security vulnerability scan
☐ Database maintenance
☐ Log cleanup and rotation
☐ Full disaster recovery test
☐ Performance review
☐ Update compliance documentation
☐ Rotate secrets (quarterly)
```

### Quarterly Checklist

```
☐ Major version updates
☐ Comprehensive security audit
☐ Rotate all secrets
☐ Penetration testing
☐ Full disaster recovery drill
☐ Update operational procedures
```

---

## 📞 Incident Response

### Website/API Down

```bash
# 1. Determine status
curl -k https://data01.al64.abrdns.com/v1/health

# 2. Check container status
docker-compose -f docker-compose.production.yml ps

# 3. If containers down, restart
docker-compose -f docker-compose.production.yml up -d

# 4. Check logs
docker-compose -f docker-compose.production.yml logs --tail=100

# 5. If still down, check system resources
docker stats
df -h
free -h

# 6. Notify stakeholders
# [Send communication about incident]

# 7. Document incident
# [Add to incident log]
```

### High Error Rate

```bash
# 1. Identify error pattern
docker-compose -f docker-compose.production.yml logs --since 30m api | grep ERROR

# 2. Check specific endpoints
curl -k https://data01.al64.abrdns.com/v1/health
curl -k https://data01.al64.abrdns.com/api/spec

# 3. Review recent deployments
git log --oneline -5

# 4. Roll back if needed
# [Restart with previous image if necessary]

# 5. Notify stakeholders
# [Send communication]

# 6. Investigate root cause
# [Review logs, code, dependencies]
```

### Security Incident

```bash
# 1. Enable detailed logging
docker-compose -f docker-compose.production.yml down
# Update .env.production: LOG_LEVEL=debug
docker-compose -f docker-compose.production.yml up -d

# 2. Collect logs
docker-compose -f docker-compose.production.yml logs > incident-logs.txt

# 3. Isolate if necessary
# [Take system offline if confirmed breach]

# 4. Notify security team
# [Contact security contacts]

# 5. Rotate all secrets
# [Follow ENVIRONMENT_SETUP.md procedures]

# 6. Scan for vulnerabilities
docker scan video-api-prod
docker scan video-nginx-prod

# 7. Post-incident review
# [Analyze root cause and improvements]
```

---

## 📚 Reference Commands

### Status & Information

```bash
# Container status
docker-compose -f docker-compose.production.yml ps

# Container details
docker-compose -f docker-compose.production.yml config

# System information
docker stats --no-stream
docker system info

# Disk usage
df -h
du -sh *
```

### Logs & Debugging

```bash
# View logs
docker-compose -f docker-compose.production.yml logs -f

# Tail logs
docker-compose -f docker-compose.production.yml logs --tail=100

# Logs since time
docker-compose -f docker-compose.production.yml logs --since 1h

# Search logs
docker-compose -f docker-compose.production.yml logs | grep "pattern"

# Save logs to file
docker-compose -f docker-compose.production.yml logs > debug.log
```

### Management

```bash
# Start services
docker-compose -f docker-compose.production.yml up -d

# Stop services
docker-compose -f docker-compose.production.yml down

# Restart services
docker-compose -f docker-compose.production.yml restart

# Restart specific service
docker-compose -f docker-compose.production.yml restart api

# Rebuild containers
docker-compose -f docker-compose.production.yml up -d --build

# Remove volumes (WARNING: deletes data)
docker-compose -f docker-compose.production.yml down -v
```

---

## 🎓 Getting Help

**Where to Find Information:**
- Logs: `docker-compose logs -f`
- Configuration: `.env.production`
- Documentation: `PRODUCTION_DEPLOYMENT.md`
- Security: `SECURITY_CHECKLIST.md`
- API Docs: https://data01.al64.abrdns.com/docs

**Emergency Contacts:**
- On-Call Engineer: [Contact info]
- Security Team: [Contact info]
- System Administrator: [Contact info]

---

**Last Updated:** 2024-12-25  
**Version:** 1.0.0  
**Status:** Production Ready
