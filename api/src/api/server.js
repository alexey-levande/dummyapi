const express = require('express');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Load Swagger spec
let swaggerSpec = null;
try {
  const swaggerPath = path.join(__dirname, 'swagger.yaml');
  const swaggerContent = fs.readFileSync(swaggerPath, 'utf8');
  swaggerSpec = swaggerContent;
} catch (err) {
  console.warn('Warning: swagger.yaml not found');
}

// In-memory storage for demo purposes
const storage = {
  webcams: new Map(),
  streams: new Map(),
  recordings: new Map(),
  processingJobs: new Map(),
  analyticsJobs: new Map(),
};

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  // Public endpoints (no auth required)
  const publicPaths = [
    '/v1/health',
    '/v1/login',
    '/v1/logout',
    '/docs',
    '/swagger.yaml',
    '/api/spec',
  ];

  if (publicPaths.includes(req.path)) {
    return next();
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'No authorization token provided',
    });
  }

  // Simple token validation (in production, verify JWT)
  if (token !== 'valid-token') {
    return res.status(401).json({
      code: 'UNAUTHORIZED',
      message: 'Invalid authorization token',
    });
  }

  next();
};

app.use(authenticateToken);

// ==================== API DOCUMENTATION ====================

// Swagger spec endpoint (public)
app.get('/swagger.yaml', (req, res) => {
  if (!swaggerSpec) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Swagger specification not available',
    });
  }
  res.type('application/yaml').send(swaggerSpec);
});

// API specification in JSON format (public)
app.get('/api/spec', (req, res) => {
  if (!swaggerSpec) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'API specification not available',
    });
  }
  // Convert YAML to JSON (simple response with spec info)
  res.status(200).json({
    message: 'API Specification',
    format: 'OpenAPI 3.0.0',
    endpoints: 30,
    models: 15,
    swaggerUrl: '/swagger.yaml',
    description: 'Video Processing & Webcam Management API',
  });
});

// Swagger UI HTML (public)
app.get('/docs', (req, res) => {
  // Detect if we're behind a reverse proxy at /api path
  // Check X-Original-Request-URI header set by Nginx (preserves /api/docs)
  const originalUri = req.headers['x-original-request-uri'] || req.originalUrl;
  const basePath = originalUri.includes('/api/') ? '/api' : '';
  const swaggerUrl = `${basePath}/swagger.yaml`;
  
  const html = `
<!DOCTYPE html>
<html>
  <head>
    <title>Video API - Swagger UI</title>
    <meta charset="utf-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@3/swagger-ui.css">
    <style>
      html {
        box-sizing: border-box;
        overflow: -moz-scrollbars-vertical;
        overflow-y: scroll;
      }
      *, *:before, *:after {
        box-sizing: inherit;
      }
      body {
        margin: 0;
        padding: 0;
      }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@3/swagger-ui-bundle.js" charset="UTF-8"></script>
    <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@3/swagger-ui-standalone-preset.js" charset="UTF-8"></script>
    <script>
      window.onload = function() {
        const ui = SwaggerUIBundle({
          url: '${swaggerUrl}',
          dom_id: '#swagger-ui',
          deepLinking: true,
          presets: [
            SwaggerUIBundle.presets.apis,
            SwaggerUIStandalonePreset
          ],
          plugins: [
            SwaggerUIBundle.plugins.DownloadUrl
          ],
          layout: "StandaloneLayout",
          defaultModelsExpandDepth: 1,
          defaultModelExpandDepth: 1,
        });
        window.ui = ui;
      };
    </script>
  </body>
</html>
  `;
  res.type('text/html').send(html);
});

// ==================== AUTHENTICATION ====================

// Login endpoint (public - always returns error)
app.post('/v1/login', (req, res) => {
  const { email, password } = req.body;

  // Log the login attempt for debugging
  console.log('[LOGIN] User attempting login with email:', email);

  // Validate input
  if (!email || !password) {
    console.log('[LOGIN] Validation failed: missing email or password');
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Email and password are required',
    });
  }

  // Log received credentials
  console.log('[LOGIN] Received credentials - Email:', email, 'Password length:', password.length);

  // Always return invalid credentials error (as requested)
  console.log('[LOGIN] Returning 401 Unauthorized');
  return res.status(401).json({
    code: 'UNAUTHORIZED',
    message: 'Invalid email or password',
  });
});

// Logout endpoint (public - always returns success)
app.post('/v1/logout', (req, res) => {
  // In a real application, this would invalidate the session/token
  // For demonstration purposes, always return success
  return res.status(200).json({
    code: 'SUCCESS',
    message: 'Logged out successfully',
  });
});

// ==================== HEALTH ====================
app.get('/v1/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ==================== WEBCAMS ====================

// List all webcams
app.get('/v1/webcams', (req, res) => {
  const status = req.query.status;
  const location = req.query.location;
  const skip = parseInt(req.query.skip) || 0;
  const limit = parseInt(req.query.limit) || 50;

  let webcams = Array.from(storage.webcams.values());

  if (status) {
    webcams = webcams.filter((w) => w.status === status);
  }
  if (location) {
    webcams = webcams.filter((w) => w.location === location);
  }

  const total = webcams.length;
  const paginatedWebcams = webcams.slice(skip, skip + limit);

  res.status(200).json({
    total,
    webcams: paginatedWebcams,
  });
});

// Create a new webcam
app.post('/v1/webcams', (req, res) => {
  const { name, url, type, location, credentials } = req.body;

  if (!name || !url || !type) {
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Missing required fields: name, url, type',
    });
  }

  const id = uuidv4();
  const webcam = {
    id,
    name,
    url,
    type,
    location: location || 'Unknown',
    status: 'offline',
    resolution: { width: 1920, height: 1080 },
    fps: 30,
    lastConnected: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (credentials) {
    webcam.credentials = credentials;
  }

  storage.webcams.set(id, webcam);

  res.status(201).json(webcam);
});

// Get webcam details
app.get('/v1/webcams/:webcamId', (req, res) => {
  const { webcamId } = req.params;
  const webcam = storage.webcams.get(webcamId);

  if (!webcam) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  res.status(200).json(webcam);
});

// Update webcam configuration
app.patch('/v1/webcams/:webcamId', (req, res) => {
  const { webcamId } = req.params;
  const webcam = storage.webcams.get(webcamId);

  if (!webcam) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  const { name, location, credentials } = req.body;

  if (name) webcam.name = name;
  if (location) webcam.location = location;
  if (credentials) webcam.credentials = credentials;
  webcam.updatedAt = new Date().toISOString();

  storage.webcams.set(webcamId, webcam);

  res.status(200).json(webcam);
});

// Delete a webcam
app.delete('/v1/webcams/:webcamId', (req, res) => {
  const { webcamId } = req.params;

  if (!storage.webcams.has(webcamId)) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  storage.webcams.delete(webcamId);
  res.status(204).send();
});

// Connect to webcam
app.post('/v1/webcams/:webcamId/connect', (req, res) => {
  const { webcamId } = req.params;
  const { timeout } = req.body;

  const webcam = storage.webcams.get(webcamId);

  if (!webcam) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  webcam.status = 'connected';
  webcam.lastConnected = new Date().toISOString();
  storage.webcams.set(webcamId, webcam);

  res.status(200).json({
    webcamId,
    status: 'connected',
    connectionTime: new Date().toISOString(),
  });
});

// Disconnect from webcam
app.post('/v1/webcams/:webcamId/disconnect', (req, res) => {
  const { webcamId } = req.params;
  const webcam = storage.webcams.get(webcamId);

  if (!webcam) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  webcam.status = 'offline';
  storage.webcams.set(webcamId, webcam);

  res.status(200).json({
    webcamId,
    status: 'offline',
  });
});

// ==================== STREAMS ====================

// List all streams
app.get('/v1/streams', (req, res) => {
  const webcamId = req.query.webcamId;
  const status = req.query.status;

  let streams = Array.from(storage.streams.values());

  if (webcamId) {
    streams = streams.filter((s) => s.webcamId === webcamId);
  }
  if (status) {
    streams = streams.filter((s) => s.status === status);
  }

  res.status(200).json({
    total: streams.length,
    streams,
  });
});

// Start a new stream
app.post('/v1/streams', (req, res) => {
  const { webcamId, format, bitrate, resolution } = req.body;

  if (!webcamId) {
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Missing required field: webcamId',
    });
  }

  const webcam = storage.webcams.get(webcamId);
  if (!webcam) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Webcam not found',
    });
  }

  const id = uuidv4();
  const stream = {
    id,
    webcamId,
    status: 'active',
    startTime: new Date().toISOString(),
    endTime: null,
    format: format || 'hls',
    bitrate: bitrate || 2500,
    resolution: resolution || { width: 1920, height: 1080 },
  };

  storage.streams.set(id, stream);

  res.status(201).json(stream);
});

// Get stream details
app.get('/v1/streams/:streamId', (req, res) => {
  const { streamId } = req.params;
  const stream = storage.streams.get(streamId);

  if (!stream) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  res.status(200).json(stream);
});

// Stop a stream
app.delete('/v1/streams/:streamId', (req, res) => {
  const { streamId } = req.params;

  if (!storage.streams.has(streamId)) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  storage.streams.delete(streamId);
  res.status(204).send();
});

// Pause a stream
app.post('/v1/streams/:streamId/pause', (req, res) => {
  const { streamId } = req.params;
  const stream = storage.streams.get(streamId);

  if (!stream) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  stream.status = 'paused';
  storage.streams.set(streamId, stream);

  res.status(200).json(stream);
});

// Resume a stream
app.post('/v1/streams/:streamId/resume', (req, res) => {
  const { streamId } = req.params;
  const stream = storage.streams.get(streamId);

  if (!stream) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  stream.status = 'active';
  storage.streams.set(streamId, stream);

  res.status(200).json(stream);
});

// Get stream statistics
app.get('/v1/streams/:streamId/stats', (req, res) => {
  const { streamId } = req.params;
  const stream = storage.streams.get(streamId);

  if (!stream) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  const stats = {
    streamId,
    uptime: Math.floor(Math.random() * 3600),
    framesProcessed: Math.floor(Math.random() * 100000),
    droppedFrames: Math.floor(Math.random() * 100),
    averageBitrate: 2400,
    currentBitrate: 2450,
    bandwidth: 0.31,
    viewers: Math.floor(Math.random() * 100),
  };

  res.status(200).json(stats);
});

// ==================== RECORDINGS ====================

// List all recordings
app.get('/v1/recordings', (req, res) => {
  const webcamId = req.query.webcamId;
  const status = req.query.status;
  const skip = parseInt(req.query.skip) || 0;
  const limit = parseInt(req.query.limit) || 50;

  let recordings = Array.from(storage.recordings.values());

  if (webcamId) {
    recordings = recordings.filter((r) => r.webcamId === webcamId);
  }
  if (status) {
    recordings = recordings.filter((r) => r.status === status);
  }

  const total = recordings.length;
  const paginatedRecordings = recordings.slice(skip, skip + limit);

  res.status(200).json({
    total,
    recordings: paginatedRecordings,
  });
});

// Start recording a stream
app.post('/v1/recordings', (req, res) => {
  const { streamId, format, quality, includeAudio } = req.body;

  if (!streamId) {
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Missing required field: streamId',
    });
  }

  const stream = storage.streams.get(streamId);
  if (!stream) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Stream not found',
    });
  }

  const id = uuidv4();
  const recording = {
    id,
    streamId,
    webcamId: stream.webcamId,
    status: 'recording',
    startTime: new Date().toISOString(),
    endTime: null,
    duration: null,
    fileSize: null,
    format: format || 'mp4',
    resolution: stream.resolution,
    createdAt: new Date().toISOString(),
  };

  storage.recordings.set(id, recording);

  res.status(201).json(recording);
});

// Get recording details
app.get('/v1/recordings/:recordingId', (req, res) => {
  const { recordingId } = req.params;
  const recording = storage.recordings.get(recordingId);

  if (!recording) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Recording not found',
    });
  }

  res.status(200).json(recording);
});

// Delete a recording
app.delete('/v1/recordings/:recordingId', (req, res) => {
  const { recordingId } = req.params;

  if (!storage.recordings.has(recordingId)) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Recording not found',
    });
  }

  storage.recordings.delete(recordingId);
  res.status(204).send();
});

// Stop recording
app.post('/v1/recordings/:recordingId/stop', (req, res) => {
  const { recordingId } = req.params;
  const recording = storage.recordings.get(recordingId);

  if (!recording) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Recording not found',
    });
  }

  recording.status = 'completed';
  recording.endTime = new Date().toISOString();
  recording.duration = Math.floor(Math.random() * 3600);
  recording.fileSize = Math.floor(Math.random() * 1000000000);

  storage.recordings.set(recordingId, recording);

  res.status(200).json(recording);
});

// Download recording
app.get('/v1/recordings/:recordingId/download', (req, res) => {
  const { recordingId } = req.params;
  const format = req.query.format || 'mp4';

  const recording = storage.recordings.get(recordingId);

  if (!recording) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Recording not found',
    });
  }

  if (recording.status !== 'completed') {
    return res.status(422).json({
      code: 'UNPROCESSABLE_ENTITY',
      message: 'Recording is still processing',
    });
  }

  res.set('Content-Type', 'video/mp4');
  res.set('Content-Disposition', `attachment; filename="recording.${format}"`);
  res.status(200).send(Buffer.from('Mock video data'));
});

// Get recording thumbnail
app.get('/v1/recordings/:recordingId/thumbnail', (req, res) => {
  const { recordingId } = req.params;

  const recording = storage.recordings.get(recordingId);

  if (!recording) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Recording not found',
    });
  }

  res.set('Content-Type', 'image/jpeg');
  res.set('Content-Disposition', 'inline; filename="thumbnail.jpg"');
  res.status(200).send(Buffer.from('Mock image data'));
});

// ==================== PROCESSING ====================

// List processing jobs
app.get('/v1/processing/jobs', (req, res) => {
  const status = req.query.status;
  const skip = parseInt(req.query.skip) || 0;
  const limit = parseInt(req.query.limit) || 50;

  let jobs = Array.from(storage.processingJobs.values());

  if (status) {
    jobs = jobs.filter((j) => j.status === status);
  }

  const total = jobs.length;
  const paginatedJobs = jobs.slice(skip, skip + limit);

  res.status(200).json({
    total,
    jobs: paginatedJobs,
  });
});

// Create processing job
app.post('/v1/processing/jobs', (req, res) => {
  const { type, inputFile, outputFormat, parameters } = req.body;

  if (!type || !inputFile) {
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Missing required fields: type, inputFile',
    });
  }

  const id = uuidv4();
  const job = {
    id,
    type,
    status: 'pending',
    inputFile,
    outputFormat: outputFormat || 'mp4',
    progress: 0,
    createdAt: new Date().toISOString(),
    startedAt: null,
    completedAt: null,
  };

  storage.processingJobs.set(id, job);

  res.status(201).json(job);
});

// Get processing job
app.get('/v1/processing/jobs/:jobId', (req, res) => {
  const { jobId } = req.params;
  const job = storage.processingJobs.get(jobId);

  if (!job) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Job not found',
    });
  }

  res.status(200).json(job);
});

// Cancel processing job
app.delete('/v1/processing/jobs/:jobId', (req, res) => {
  const { jobId } = req.params;
  const job = storage.processingJobs.get(jobId);

  if (!job) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Job not found',
    });
  }

  if (job.status === 'completed') {
    return res.status(409).json({
      code: 'CONFLICT',
      message: 'Cannot cancel completed job',
    });
  }

  storage.processingJobs.delete(jobId);
  res.status(204).send();
});

// Get processing job result
app.get('/v1/processing/jobs/:jobId/result', (req, res) => {
  const { jobId } = req.params;
  const job = storage.processingJobs.get(jobId);

  if (!job) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Job not found',
    });
  }

  if (job.status === 'processing') {
    return res.status(202).json({
      code: 'PROCESSING',
      message: 'Job still processing',
      progress: job.progress,
    });
  }

  const result = {
    jobId,
    status: job.status,
    outputFile: job.status === 'completed' ? 'output.mp4' : null,
    fileSize: job.status === 'completed' ? 1024000 : null,
    duration: job.status === 'completed' ? 3600 : null,
    metadata: {},
  };

  res.status(200).json(result);
});

// Analyze video
app.post('/v1/processing/analytics', (req, res) => {
  const { recordingId, analysisType, parameters } = req.body;

  if (!recordingId || !analysisType) {
    return res.status(400).json({
      code: 'INVALID_REQUEST',
      message: 'Missing required fields: recordingId, analysisType',
    });
  }

  const id = uuidv4();
  const analyticsJob = {
    id,
    recordingId,
    analysisType,
    status: 'queued',
    progress: 0,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  storage.analyticsJobs.set(id, analyticsJob);

  res.status(201).json(analyticsJob);
});

// Get analytics results
app.get('/v1/processing/analytics/:analyticsId/results', (req, res) => {
  const { analyticsId } = req.params;
  const analyticsJob = storage.analyticsJobs.get(analyticsId);

  if (!analyticsJob) {
    return res.status(404).json({
      code: 'NOT_FOUND',
      message: 'Analytics job not found',
    });
  }

  if (analyticsJob.status === 'processing') {
    return res.status(202).json({
      code: 'PROCESSING',
      message: 'Analysis still in progress',
      progress: analyticsJob.progress,
    });
  }

  const results = {
    jobId: analyticsJob.id,
    analysisType: analyticsJob.analysisType,
    status: analyticsJob.status,
    detections: analyticsJob.status === 'completed' ? [
      {
        type: 'motion',
        timestamp: new Date().toISOString(),
        confidence: 0.95,
        details: { region: 'center' },
      },
    ] : [],
    summary: {
      totalDetections: 10,
      analysisTime: 300,
    },
  };

  res.status(200).json(results);
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    code: 'INTERNAL_SERVER_ERROR',
    message: 'Internal server error',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    code: 'NOT_FOUND',
    message: 'Endpoint not found',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Video API server running on port ${PORT}`);
});

module.exports = app;
