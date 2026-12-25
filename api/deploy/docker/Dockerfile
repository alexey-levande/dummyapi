FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY ../../src/package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY ../../src/api/server.js .

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/v1/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "server.js"]
