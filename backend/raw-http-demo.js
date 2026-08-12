/**
 * Raw Node.js HTTP server demo — demonstrates manual request/response handling
 * without Express. Run: npm run raw-demo
 *
 * Endpoints:
 *   GET  /health  — health check
 *   GET  /api/info — app info (JSON)
 *   POST /api/echo — echoes JSON body back
 */
const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

const PORT = 3099;

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const buffer = Buffer.concat(chunks);
      if (buffer.length === 0) return resolve(null);
      try {
        resolve(JSON.parse(buffer.toString('utf8')));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Stream a file using Node.js streams (demonstrates Buffers + Streams).
 */
function streamFile(res, filePath) {
  const stat = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': 'application/octet-stream',
    'Content-Length': stat.size,
  });
  const readStream = fs.createReadStream(filePath);
  readStream.pipe(res);
  readStream.on('error', () => {
    res.writeHead(500);
    res.end('Stream error');
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  const method = req.method;

  console.log(`[RAW HTTP] ${method} ${pathname}`);

  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  try {
    if (method === 'GET' && pathname === '/health') {
      return sendJson(res, 200, { status: 'ok', server: 'raw-node-http' });
    }

    if (method === 'GET' && pathname === '/api/info') {
      return sendJson(res, 200, {
        app: 'Vehicle Service Tracker',
        version: '1.0.0',
        description: 'Raw Node.js HTTP demo module',
        note: 'Production API runs on Express at port 3001',
      });
    }

    if (method === 'POST' && pathname === '/api/echo') {
      const body = await parseBody(req);
      return sendJson(res, 200, { received: body, timestamp: new Date().toISOString() });
    }

    if (method === 'GET' && pathname === '/api/stream-demo') {
      const demoFile = path.join(__dirname, 'package.json');
      return streamFile(res, demoFile);
    }

    sendJson(res, 404, { error: 'Not found', path: pathname });
  } catch (err) {
    sendJson(res, 400, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`Raw HTTP demo server running at http://localhost:${PORT}`);
  console.log('Try: curl http://localhost:3099/health');
  console.log('Try: curl -X POST http://localhost:3099/api/echo -H "Content-Type: application/json" -d \'{"test":true}\'');
});

module.exports = server;
