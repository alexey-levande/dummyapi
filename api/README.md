# API Project - Organized Folder Structure

**Location:** `/mnt/c/al/Projects/Study/ai/dummyapi/api/`

This folder contains a complete, production-ready Video Processing & Webcam Management API with comprehensive documentation and deployment configuration.

## 📁 Folder Structure

```
api/
├── 📄 README.md                    (This file - Folder structure overview)
│
├── 📂 src/                         ← API Source Code
│   ├── api/
│   │   └── server.js              (Express.js API - 843 lines, 30+ endpoints)
│   ├── middleware/                (Custom middleware - placeholder)
│   ├── utils/                      (Utility functions - placeholder)
│   ├── package.json               (Node.js dependencies)
│   └── req.txt                    (Requirements/dependencies list)
│
├── 📂 config/                      ← Configuration Files
│   ├── .gitignore                 (Git ignore rules)
│   ├── production/
│   │   └── .env.production        (Production environment variables)
│   └── development/
│       └── .env.example           (Example environment file)
│
├── 📂 deploy/                      ← Deployment Configuration
│   ├── docker/
│   │   ├── Dockerfile             (Container definition)
│   │   ├── docker-compose.yml     (Development Docker setup)
│   │   └── docker-compose.production.yml (Production Docker setup)
│   ├── nginx/
│   │   ├── nginx.conf             (Development Nginx config)
│   │   └── nginx.conf.production  (Production Nginx config)
│   └── scripts/
│       └── setup-ssl.sh           (SSL certificate automation script)
│
├── 📂 docs/                        ← Documentation (100+ pages)
│   ├── guides/
│   │   ├── README.md              (Main API documentation)
│   │   ├── PRODUCTION_README.md              (5-minute quick start)
│   │   ├── PRODUCTION_DEPLOYMENT.md         (20-minute detailed guide)
│   │   ├── PRODUCTION_DEPLOYMENT_INDEX.md   (Complete reference)
│   │   ├── ENVIRONMENT_SETUP.md             (Configuration guide)
│   │   ├── OPERATIONS.md                    (Daily/weekly/monthly procedures)
│   │   └── QUICKSTART.md                    (Quick start guide)
│   ├── checklists/
│   │   ├── DEPLOYMENT_CHECKLIST.md          (Pre/post deployment verification)
│   │   └── SECURITY_CHECKLIST.md            (100+ security items)
│   ├── api-reference/
│   │   ├── swagger.yaml           (OpenAPI 3.0.0 specification - 28KB)
│   │   ├── SWAGGER_DOCUMENTATION.md (Swagger UI access and usage)
│   │   └── SWAGGER_API_ACCESS.txt  (API access guide)
│   ├── examples/
│   │   └── CURL_EXAMPLES.md       (Example API requests)
│   └── [Summary files]            (Additional documentation)
│       ├── PRODUCTION_SETUP_COMPLETE.txt
│       ├── DEPLOYMENT_COMPLETE_SUMMARY.txt
│       ├── FINAL_PRODUCTION_READINESS.txt
│       └── [4+ more summary files]
│
├── 📂 tests/                       ← Testing
│   └── test-api.sh               (Automated test script - 514 lines, 14+ tests)
│
├── 📂 ssl/                         ← SSL Certificates (created on deployment)
│   ├── data01.al64.abrdns.com.crt
│   ├── data01.al64.abrdns.com.key
│   └── data01.al64.abrdns.com.chain.crt
│
└── 📂 logs/                        ← Application Logs (created on deployment)
    ├── api/                        (API server logs)
    └── nginx/                      (Nginx access/error logs)
```

## 🚀 Quick Start

### 1. Read Documentation (First Time)
```bash
# Project overview
cat docs/guides/README.md

# Quick start (5 minutes)
cat docs/guides/PRODUCTION_README.md

# Detailed deployment (20 minutes)
cat docs/guides/PRODUCTION_DEPLOYMENT.md
```

### 2. Setup SSL Certificates
```bash
cd deploy/scripts/
./setup-ssl.sh
```

### 3. Configure Environment
```bash
nano config/production/.env.production
# Update: JWT_SECRET=your-secret-key
```

### 4. Deploy
```bash
cd deploy/docker/
docker-compose -f docker-compose.production.yml up -d
```

### 5. Verify
```bash
curl -k https://data01.al64.abrdns.com/v1/health
```

## 📂 Folder Guide

### `src/` - API Source Code
Contains all Express.js API code, middleware, and utilities.

**Files:**
- `api/server.js` - Main API (843 lines, 30+ endpoints)
- `package.json` - Node.js dependencies
- `req.txt` - Requirements list
- `middleware/` - Custom middleware (expandable)
- `utils/` - Utility functions (expandable)

### `config/` - Configuration
Environment-specific configuration files.

**Structure:**
- `production/.env.production` - Production environment variables
- `development/.env.example` - Example environment file
- `.gitignore` - Git ignore rules

**Key Variables:**
- `DOMAIN=data01.al64.abrdns.com`
- `JWT_SECRET=your-secret-key`
- `NODE_ENV=production`

### `deploy/` - Deployment Configuration
All Docker, Nginx, and deployment scripts.

**Sub-folders:**
- `docker/` - Dockerfile and docker-compose files
- `nginx/` - Nginx configuration (development & production)
- `scripts/` - Deployment automation scripts (SSL setup, etc.)

**Key Files:**
- `docker/docker-compose.production.yml` - Production deployment
- `nginx/nginx.conf.production` - Production web server config
- `scripts/setup-ssl.sh` - SSL certificate automation

### `docs/` - Documentation
Comprehensive documentation (100+ pages).

**Sub-folders:**
- `guides/` - Main guides (quick start, deployment, operations)
- `checklists/` - Deployment and security checklists
- `api-reference/` - API documentation and OpenAPI spec
- `examples/` - API request examples

**Key Files:**
- `guides/PRODUCTION_README.md` - 5-minute quick start
- `guides/PRODUCTION_DEPLOYMENT.md` - 20-minute detailed guide
- `guides/PRODUCTION_DEPLOYMENT_INDEX.md` - Complete reference
- `guides/ENVIRONMENT_SETUP.md` - Configuration guide
- `guides/OPERATIONS.md` - Operational procedures
- `checklists/DEPLOYMENT_CHECKLIST.md` - Verification checklist
- `checklists/SECURITY_CHECKLIST.md` - 100+ security items
- `api-reference/swagger.yaml` - OpenAPI 3.0.0 spec

### `tests/` - Testing
Automated testing scripts.

**Files:**
- `test-api.sh` - Automated test suite (14+ tests)

### `ssl/` - SSL Certificates
Created after running `deploy/scripts/setup-ssl.sh`

**Files:**
- `data01.al64.abrdns.com.crt` - Certificate
- `data01.al64.abrdns.com.key` - Private key
- `data01.al64.abrdns.com.chain.crt` - Certificate chain

### `logs/` - Application Logs
Created on deployment for log storage.

**Sub-folders:**
- `api/` - API server logs
- `nginx/` - Nginx access/error logs

## 📖 Documentation Guide

### Getting Started (Follow in Order)

1. **This README** (2 min)
   - Understand the folder structure

2. **docs/guides/PRODUCTION_README.md** (5 min)
   - Quick overview and 3-step deployment

3. **docs/guides/ENVIRONMENT_SETUP.md** (15 min)
   - Configuration and secrets setup

4. **docs/guides/PRODUCTION_DEPLOYMENT.md** (20 min)
   - Detailed deployment procedures

5. **docs/checklists/DEPLOYMENT_CHECKLIST.md** (25 min)
   - Pre/post deployment verification

6. **docs/checklists/SECURITY_CHECKLIST.md** (20 min)
   - Security audit and hardening

7. **docs/guides/OPERATIONS.md** (15 min)
   - Daily, weekly, monthly procedures

8. **docs/guides/PRODUCTION_DEPLOYMENT_INDEX.md** (Reference)
   - Complete reference for all commands

### Quick Reference by Topic

| Topic | File | Time |
|-------|------|------|
| Deployment | `docs/guides/PRODUCTION_DEPLOYMENT.md` | 20 min |
| Configuration | `docs/guides/ENVIRONMENT_SETUP.md` | 15 min |
| Operations | `docs/guides/OPERATIONS.md` | 15 min |
| Security | `docs/checklists/SECURITY_CHECKLIST.md` | 20 min |
| Verification | `docs/checklists/DEPLOYMENT_CHECKLIST.md` | 25 min |
| API Reference | `docs/api-reference/swagger.yaml` | Ref |
| Examples | `docs/examples/CURL_EXAMPLES.md` | Ref |

## 🔧 Key Commands

### Setup & Configuration
```bash
# Generate JWT secret
openssl rand -base64 32

# Setup SSL certificates
./deploy/scripts/setup-ssl.sh

# Edit configuration
nano config/production/.env.production
```

### Deployment
```bash
# Deploy production
cd deploy/docker/
docker-compose -f docker-compose.production.yml up -d

# Deploy development
docker-compose -f docker-compose.yml up -d

# View logs
docker-compose -f docker-compose.production.yml logs -f

# Stop services
docker-compose -f docker-compose.production.yml down
```

### Testing
```bash
# Run automated tests
./tests/test-api.sh

# Health check
curl -k https://data01.al64.abrdns.com/v1/health

# View API spec
curl -k https://data01.al64.abrdns.com/swagger.yaml | head
```

## 📋 Configuration Files

### Production Environment
**Location:** `config/production/.env.production`

**Critical Variables:**
```env
DOMAIN=data01.al64.abrdns.com
JWT_SECRET=your-32-char-min-secret
NODE_ENV=production
API_BASE_URL=https://data01.al64.abrdns.com
```

**SSL Paths (auto-configured):**
```env
SSL_CERT_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.crt
SSL_KEY_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.key
SSL_CHAIN_PATH=/etc/nginx/ssl/data01.al64.abrdns.com.chain.crt
```

### Development Environment
**Location:** `config/development/.env.example`

Copy and rename to `.env` for local development.

## 🔒 Security

- ✅ HTTPS/TLS 1.2+ encryption
- ✅ Bearer token authentication
- ✅ Security headers (HSTS, CSP, X-*)
- ✅ Rate limiting (100 req/min API)
- ✅ Input validation & sanitization
- ✅ CORS protection
- ✅ Helmet middleware
- ✅ SSL auto-renewal (90 days)

**Review:** `docs/checklists/SECURITY_CHECKLIST.md`

## 🌐 API Features

- **30+ REST Endpoints** across 5 categories
  - Webcams (7 endpoints)
  - Streams (7 endpoints)
  - Recordings (6 endpoints)
  - Processing (7 endpoints)
  - Analytics (6+ endpoints)

- **Public Endpoints** (No auth required)
  - GET /v1/health
  - GET /docs
  - GET /swagger.yaml
  - GET /api/spec

- **Protected Endpoints** (Bearer token required)
  - All webcam, stream, recording, processing, and analytics endpoints

**Reference:** `docs/api-reference/swagger.yaml`

## 🎯 Deployment Steps

### Quick Deployment (15-20 minutes)

1. **Setup SSL** (5-10 min)
   ```bash
   ./deploy/scripts/setup-ssl.sh
   ```

2. **Configure** (2 min)
   ```bash
   nano config/production/.env.production
   # Update JWT_SECRET
   ```

3. **Deploy** (3 min)
   ```bash
   cd deploy/docker/
   docker-compose -f docker-compose.production.yml up -d
   ```

4. **Verify** (5 min)
   ```bash
   curl -k https://data01.al64.abrdns.com/v1/health
   ```

### Detailed Deployment

See: `docs/guides/PRODUCTION_DEPLOYMENT.md`

## ✨ What's Included

### Configuration (8 files)
- Production & development environment configs
- Docker Compose files (dev & prod)
- Dockerfile (Node.js 18 Alpine)
- Nginx configs (dev & prod)
- SSL setup automation
- Git ignore rules

### Documentation (20+ files, 100+ pages)
- 7+ main guides
- 2 checklists (deployment & security)
- API reference with OpenAPI spec
- Example requests
- Summary and reference documents

### API Code (4 files)
- server.js (843 lines, 30+ endpoints)
- swagger.yaml (28KB OpenAPI spec)
- package.json (dependencies)
- Requirements list

### Testing (1 file)
- test-api.sh (514 lines, 14+ automated tests)

### Infrastructure
- Pre-configured Docker setup
- Production Nginx configuration
- SSL/TLS automation
- Health checks & auto-restart
- Log rotation
- Resource limits

## 📊 Statistics

- **API Code:** 843 lines
- **API Endpoints:** 30+
- **OpenAPI Spec:** 28KB
- **Documentation:** 100+ pages
- **Configuration Files:** 8 files
- **Test Coverage:** 14+ automated tests
- **Deployment Time:** 15-20 minutes
- **Security Items:** 100+

## 🚀 Status

✅ **PRODUCTION READY**

All files are organized, documented, and ready for deployment.

## 📞 Getting Help

### By Question

| Question | Answer |
|----------|--------|
| "How do I deploy?" | See `docs/guides/PRODUCTION_README.md` |
| "What goes in .env?" | See `docs/guides/ENVIRONMENT_SETUP.md` |
| "What APIs exist?" | See `docs/api-reference/swagger.yaml` |
| "How do I operate this?" | See `docs/guides/OPERATIONS.md` |
| "Is this secure?" | See `docs/checklists/SECURITY_CHECKLIST.md` |
| "Need everything?" | See `docs/guides/PRODUCTION_DEPLOYMENT_INDEX.md` |

### By Role

- **Developer:** Start with `docs/guides/README.md`
- **DevOps:** Start with `docs/guides/PRODUCTION_DEPLOYMENT.md`
- **Security:** Start with `docs/checklists/SECURITY_CHECKLIST.md`
- **Operations:** Start with `docs/guides/OPERATIONS.md`

## 📝 File Organization Benefits

✅ **Clear Structure** - Files organized by purpose  
✅ **Easy Navigation** - Find files quickly  
✅ **Scalability** - Easy to add new components  
✅ **Maintenance** - Clearer for team collaboration  
✅ **Professional** - Matches enterprise standards  

---

**Project Location:** `/mnt/c/al/Projects/Study/ai/dummyapi/api/`  
**Domain:** `data01.al64.abrdns.com`  
**Version:** 1.0.0  
**Last Updated:** 2024-12-25
