# Production Security Checklist

**Domain:** data01.al64.abrdns.com  
**Last Updated:** 2024-12-25  
**Status:** Production Ready

---

## 🔐 SSL/TLS Configuration

- [ ] SSL certificate installed and valid
  ```bash
  openssl x509 -in ssl/data01.al64.abrdns.com.crt -text -noout
  ```

- [ ] Certificate chain configured correctly
  ```bash
  openssl verify -CAfile ssl/data01.al64.abrdns.com.chain.crt ssl/data01.al64.abrdns.com.crt
  ```

- [ ] Certificate auto-renewal enabled
  - [ ] Certbot service running in docker-compose
  - [ ] Renewal testing: `certbot renew --dry-run`

- [ ] TLS 1.2 and 1.3 only (no TLS 1.0/1.1)
  - Configured in `nginx.conf.production`

- [ ] Strong cipher suites configured
  - Configured in `nginx.conf.production`

- [ ] HSTS header enabled
  ```
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  ```

- [ ] Certificate pinning considered (optional)

---

## 🛡️ Security Headers

- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: SAMEORIGIN
- [ ] X-XSS-Protection: 1; mode=block
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] Permissions-Policy configured
- [ ] Content-Security-Policy configured (optional)

**Check headers:**
```bash
curl -kI https://data01.al64.abrdns.com | grep -E "X-|Strict|Content-Security"
```

---

## 🔑 Authentication & Authorization

- [ ] JWT_SECRET changed from default
  ```bash
  # Generate strong secret
  openssl rand -base64 32
  ```

- [ ] Token expiry configured (24h recommended)
- [ ] Bearer token validation implemented
- [ ] 401 responses properly configured
- [ ] Public endpoints identified and secured
- [ ] API key rotation strategy documented
- [ ] Rate limiting per user/IP configured

**Test authentication:**
```bash
# Should fail without token
curl https://data01.al64.abrdns.com/v1/webcams

# Should work with token
curl -H "Authorization: Bearer valid-token" \
     https://data01.al64.abrdns.com/v1/webcams
```

---

## 🚫 Access Control

- [ ] Firewall rules configured
  ```bash
  # Allow HTTPS
  sudo ufw allow 443
  # Allow HTTP (for Let's Encrypt)
  sudo ufw allow 80
  # Allow SSH
  sudo ufw allow 22
  ```

- [ ] Rate limiting enabled
  - API: 100 req/min per IP
  - Docs: 1000 req/min per IP
  - Downloads: Burst limit 5

- [ ] DDoS protection considered
- [ ] IP whitelist configured (if needed)
- [ ] VPN/SSH access only for administration

**Test rate limiting:**
```bash
# Should get rate limited after 100 requests/min
for i in {1..110}; do 
  curl -s https://data01.al64.abrdns.com/v1/health
done | grep -c 429
```

---

## 🗄️ Database Security

- [ ] Database password changed from default
- [ ] Database user permissions restricted
- [ ] Database connection encrypted (if external)
- [ ] Database backups encrypted
- [ ] Database credentials in `.env.production` only
- [ ] Database firewall rules: localhost only
- [ ] Regular database security audits

**Check database security:**
```bash
# Never store credentials in code
grep -r "password" . --include="*.js" --include="*.json"
# Should only find in .env.production (not in repo)
```

---

## 📋 Configuration Management

- [ ] `.env.production` exists and NOT in git
  ```bash
  # Verify .gitignore
  grep ".env.production" .gitignore
  ```

- [ ] All secrets in environment variables
- [ ] No hardcoded credentials in code
- [ ] Configuration validated on startup
- [ ] Error messages don't expose sensitive info
- [ ] Log files don't contain sensitive data

**Check for exposed secrets:**
```bash
# Scan code for hardcoded secrets
grep -r "password\|secret\|key" src/ --include="*.js"
```

---

## 📝 Logging & Monitoring

- [ ] Logging configured and working
  ```bash
  docker-compose -f docker-compose.production.yml logs -f api
  ```

- [ ] Log rotation enabled (10MB, 3 files max)
- [ ] Sensitive data not logged (passwords, tokens)
- [ ] Error monitoring configured
- [ ] Performance monitoring enabled
- [ ] Security event logging implemented
- [ ] Log retention policy defined

**Check logs:**
```bash
# View recent logs
docker-compose -f docker-compose.production.yml logs --tail=100 api

# Check for errors
docker-compose -f docker-compose.production.yml logs api | grep ERROR
```

---

## 🔄 Input Validation & Sanitization

- [ ] All inputs validated on server side
- [ ] No SQL injection vulnerabilities
- [ ] No command injection vulnerabilities
- [ ] File upload restrictions configured
- [ ] File type validation implemented
- [ ] Maximum file size limits set (10GB configured)
- [ ] Request payload size limits set
- [ ] XSS protection implemented

**Test input validation:**
```bash
# Should reject invalid input
curl -X POST https://data01.al64.abrdns.com/v1/webcams \
  -H "Authorization: Bearer valid-token" \
  -H "Content-Type: application/json" \
  -d '{"invalid": "data"}'
```

---

## 🚀 Deployment Security

- [ ] Docker images from trusted sources
- [ ] No hardcoded secrets in Dockerfile
- [ ] Non-root user in Docker containers
- [ ] Read-only filesystems where possible
- [ ] Volume permissions properly set
- [ ] No unnecessary ports exposed
- [ ] Container security scanning done
  ```bash
  docker scan video-api-prod
  docker scan video-nginx-prod
  ```

---

## 🔄 Data Protection

- [ ] HTTPS enforced everywhere
- [ ] HTTP redirects to HTTPS
- [ ] Data encryption at rest (if sensitive)
- [ ] Data encryption in transit (TLS)
- [ ] Sensitive data not cached
- [ ] Cache headers configured properly
- [ ] Session management secure
- [ ] CSRF protection considered

---

## 📊 API Security

- [ ] API versioning strategy (v1 implemented)
- [ ] Deprecated endpoints handled
- [ ] API rate limiting configured
- [ ] API authentication required
- [ ] API responses don't expose internals
- [ ] Error messages generic and secure
- [ ] API versioning in URL
- [ ] API documentation doesn't expose secrets

**Check API security:**
```bash
# Verify error messages are generic
curl https://data01.al64.abrdns.com/v1/nonexistent

# Verify no stack traces exposed
curl https://data01.al64.abrdns.com/v1/invalid
```

---

## 🌐 Network Security

- [ ] Firewall rules configured
- [ ] Unnecessary ports closed
- [ ] SSH key-based auth only (no passwords)
- [ ] SSH port changed (optional)
- [ ] Intrusion detection considered
- [ ] VPN for administration (optional)
- [ ] Network monitoring enabled

---

## 🛠️ Maintenance & Updates

- [ ] Automated security updates enabled
  ```bash
  # Ubuntu/Debian
  sudo apt-get install unattended-upgrades
  sudo dpkg-reconfigure -plow unattended-upgrades
  ```

- [ ] Docker images updated regularly
  ```bash
  docker-compose pull
  docker-compose up -d
  ```

- [ ] Node.js dependencies audited
  ```bash
  npm audit
  npm audit fix
  ```

- [ ] Security patches applied promptly
- [ ] Vulnerability scanning scheduled
- [ ] Backup testing performed
- [ ] Disaster recovery plan documented

---

## 👥 Access Management

- [ ] SSH key rotation policy
- [ ] Admin access logged and monitored
- [ ] Principle of least privilege applied
- [ ] Multi-factor authentication for admins (optional)
- [ ] Access review schedule documented
- [ ] Offboarding process for team members
- [ ] Service account passwords rotated

---

## 📞 Incident Response

- [ ] Incident response plan documented
- [ ] Security contact information updated
- [ ] Backup contact chain established
- [ ] Rollback procedure documented
- [ ] Security incident logging enabled
- [ ] Alert thresholds configured
- [ ] On-call rotation established

---

## ✅ Compliance & Auditing

- [ ] Privacy policy up to date
- [ ] Terms of service updated
- [ ] Data retention policy defined
- [ ] GDPR compliance (if applicable)
- [ ] Data breach notification plan
- [ ] Security audit schedule
- [ ] Compliance documentation organized
- [ ] Regular penetration testing (optional)

---

## 🧪 Testing & Validation

- [ ] SSL/TLS configuration tested
  ```bash
  # Test SSL configuration
  nmap --script ssl-enum-ciphers -p 443 data01.al64.abrdns.com
  ```

- [ ] Security headers tested
  ```bash
  curl -kI https://data01.al64.abrdns.com | grep -E "Strict|X-"
  ```

- [ ] Rate limiting tested
  ```bash
  # Verify rate limiting works
  ab -n 200 -c 10 https://data01.al64.abrdns.com/v1/health
  ```

- [ ] Authentication tested
- [ ] Authorization tested
- [ ] Error handling tested
- [ ] Input validation tested
- [ ] Security regression testing enabled

---

## 📋 Pre-Production Verification

- [ ] All checklist items reviewed
- [ ] Security team sign-off obtained
- [ ] Load testing completed
- [ ] Failover testing done
- [ ] Backup/restore tested
- [ ] Monitoring dashboards ready
- [ ] Alert rules configured
- [ ] Documentation completed

---

## 🚨 Daily/Weekly Security Tasks

### Daily:
- [ ] Check error logs for anomalies
- [ ] Monitor CPU/Memory usage
- [ ] Verify certificate validity
- [ ] Check health endpoints

### Weekly:
- [ ] Review security logs
- [ ] Audit access patterns
- [ ] Test backups
- [ ] Update dependencies
- [ ] Review rate limiting effectiveness

### Monthly:
- [ ] Security audit
- [ ] Update security policies
- [ ] Review access controls
- [ ] Penetration testing
- [ ] Security training

---

## 🔗 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express.js Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [Nginx Security](https://nginx.org/en/docs/http/ngx_http_ssl_module.html)
- [Docker Security](https://docs.docker.com/engine/security/)
- [SSL/TLS Best Practices](https://mozilla.github.io/server-side-tls/ssl-config-generator/)
- [NPM Security Audit](https://docs.npmjs.com/cli/v8/commands/npm-audit)

---

## ✍️ Sign-Off

**Reviewed By:** ________________  
**Date:** ________________  
**Status:** ☐ Approved ☐ Needs Review ☐ Failed

**Notes:**
_________________________________
_________________________________
_________________________________

---

**Next Security Review:** [Date + 3 months]  
**Security Contact:** admin@example.com  
**Incident Hotline:** +1-XXX-XXX-XXXX

---

**Keep this checklist updated and perform regular security reviews!**

