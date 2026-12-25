# HOW-TO-DEVELOP.md - Local Development Setup

**Time:** 10 minutes  
**Purpose:** Set up local environment for development and testing

## Prerequisites

- Node.js v18+ installed ([download](https://nodejs.org))
- npm v9+ installed
- Git installed

## Step 1: Verify Installation

```bash
node --version  # Should be v18+
npm --version   # Should be v9+
git --version
```

## Step 2: Clone Repository

```bash
# Navigate to your projects folder
cd ~/projects

# Clone
git clone <repo-url> dummyapi
cd dummyapi/api/src
```

## Step 3: Install Dependencies

```bash
npm install
```

**Expected output:**
```
added XX packages in Xs
```

## Step 4: Create Development Environment File

```bash
cp ../config/development/.env.example .env.development

# Edit as needed
nano .env.development
```

**Example .env.development:**
```
PORT=3000
NODE_ENV=development
JWT_SECRET=dev-secret-change-me
API_VERSION=v1
UPLOAD_DIR=./uploads
LOG_LEVEL=debug
```

## Step 5: Create Upload Directory

```bash
mkdir -p uploads
chmod 755 uploads
```

## Step 6: Start Development Server

```bash
# Option A: Simple start
npm start

# Option B: With auto-restart on file changes (requires nodemon)
npm install -g nodemon
nodemon api/server.js

# Option C: Using npm script (if configured in package.json)
npm run dev
```

**Expected output:**
```
Server running on http://localhost:3000
```

## Step 7: Test API

```bash
# In another terminal, test the health endpoint
curl http://localhost:3000/v1/health

# Expected response:
# {"status":"ok","timestamp":"...","version":"1.0.0"}
```

## Common Development Tasks

### Edit API Code

```bash
nano api/server.js  # Edit endpoints
```

After saving, server automatically restarts (if using nodemon).

### View Logs

```bash
# Real-time logs
tail -f ../../../logs/api/app.log

# Or from console output
# (logs appear in terminal where server is running)
```

### Test Authentication

```bash
# Valid token
curl -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/users

# Invalid token (should return 401)
curl -H "Authorization: Bearer bad-token" \
     http://localhost:3000/v1/users
```

### Upload Test File

```bash
echo "test" > test.txt

curl -F "file=@test.txt" \
     -H "Authorization: Bearer valid-token" \
     http://localhost:3000/v1/upload

rm test.txt
```

## Useful npm Scripts

Add to `src/package.json`:

```json
{
  "scripts": {
    "start": "node api/server.js",
    "dev": "nodemon api/server.js",
    "lint": "eslint api/",
    "test": "npm run test"
  }
}
```

Then run:
```bash
npm run dev      # With auto-restart
npm run lint     # Check code
npm test         # Run tests
```

## Stop Development Server

```bash
# If using terminal:
Ctrl+C

# If running in background:
pkill -f "node api/server.js"

# If using nodemon:
Ctrl+C
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes
# ... edit files ...

# Check status
git status

# Stage changes
git add .

# Commit
git commit -m "feat: Add my feature"

# Push
git push origin feature/my-feature

# Create pull request (on GitHub/GitLab)
```

## Debugging

### Console Logging

```javascript
// In server.js
console.log('Debug message:', value);
console.error('Error message:', error);
```

### VS Code Debugging

Create `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Launch Program",
      "program": "${workspaceFolder}/src/api/server.js",
      "restart": true,
      "console": "integratedTerminal"
    }
  ]
}
```

Then press F5 to debug.

## Common Issues

**"Port 3000 already in use"**
```bash
# Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

**"Module not found"**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**"Cannot find .env.development"**
```bash
# Create it
cp ../config/development/.env.example .env.development
```

---

**Next:** See [HOW-TO-TEST.md](HOW-TO-TEST.md) for testing the API
