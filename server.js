import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync, constants as zlibConstants } from 'node:zlib';
import { openDatabase, seedDemoUsers, DEFAULT_DB_PATH } from './src/db.js';
import { handleApiRequest } from './src/router.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, 'public');
const VIDEO_MIME = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.apk': 'application/vnd.android.package-archive',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.json', '.webmanifest', '.svg', '.glb']);
const compressedCache = new Map();

function getCompressedPayload(filePath, mtimeMs, encoding, rawBuffer) {
  const key = `${filePath}:${mtimeMs}:${encoding}`;
  const hit = compressedCache.get(key);
  if (hit) return hit;
  const out = encoding === 'br'
    ? brotliCompressSync(rawBuffer, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 } })
    : gzipSync(rawBuffer, { level: 6 });
  if (compressedCache.size > 200) compressedCache.clear();
  compressedCache.set(key, out);
  return out;
}
export function createAppServer({ dbPath = DEFAULT_DB_PATH, seed = true } = {}) {
  const db = openDatabase(dbPath);
  if (seed) {
    seedDemoUsers(db);
  }

  const server = createServer(async (req, res) => {
    try {
      const host = req.headers.host || 'localhost';
      const url = new URL(req.url || '/', `http://${host}`);

      if (url.pathname.startsWith('/api/')) {
        await handleApiRequest(db, req, res, url);
        return;
      }

      if (url.pathname.startsWith('/media/videos/')) {
        const videoDir = resolve(process.env.VIDEO_DIR || 'D:\\videogym');
        const filename = decodeURIComponent(url.pathname.slice('/media/videos/'.length));
        const videoPath = resolve(videoDir, filename);
        const ext = extname(videoPath).toLowerCase();
        if (!videoPath.startsWith(videoDir) || !VIDEO_MIME[ext]) {
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Forbidden');
          return;
        }
        const info = await stat(videoPath).catch(() => null);
        if (!info || !info.isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Video not found');
          return;
        }
        const range = req.headers.range;
        if (range) {
          const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
          const start = Math.max(0, parseInt(startStr, 10) || 0);
          const end = endStr ? Math.min(info.size - 1, parseInt(endStr, 10)) : info.size - 1;
          if (start > end || start >= info.size) {
            res.writeHead(416, { 'Content-Range': `bytes */${info.size}` });
            res.end();
            return;
          }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${info.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': VIDEO_MIME[ext],
          });
          createReadStream(videoPath, { start, end }).pipe(res);
          return;
        }
        res.writeHead(200, {
          'Content-Length': info.size,
          'Accept-Ranges': 'bytes',
          'Content-Type': VIDEO_MIME[ext],
        });
        createReadStream(videoPath).pipe(res);
        return;
      }

      let relPath = decodeURIComponent(url.pathname);
      if (relPath === '/') relPath = '/index.html';

      const targetPath = resolve(PUBLIC_DIR, `.${relPath}`);
      if (!targetPath.startsWith(PUBLIC_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      let filePath = targetPath;
      let fileInfo;
      try {
        fileInfo = await stat(filePath);
        if (fileInfo.isDirectory()) {
          filePath = join(filePath, 'index.html');
          fileInfo = await stat(filePath);
        }
      } catch {
        // SPA fallback for client routes without file extensions
        if (!extname(relPath)) {
          filePath = join(PUBLIC_DIR, 'index.html');
          fileInfo = await stat(filePath);
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not found');
          return;
        }
      }

      const content = await readFile(filePath);
      const ext = extname(filePath);
      const isSw = relPath === '/sw.js';
      const isNoCacheAsset = isSw || ext === '.js' || ext === '.css';
      const isLongCache = relPath.startsWith('/media/') || relPath.startsWith('/vendor/');
      const cacheControl = ext === '.html'
        ? 'no-store'
        : (isNoCacheAsset && !isLongCache ? 'no-cache' : (isLongCache ? 'public, max-age=86400' : 'public, max-age=3600'));

      const headers = {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': cacheControl,
      };
      let body = content;
      if (COMPRESSIBLE_EXTS.has(ext) && content.byteLength > 1024) {
        const ae = String(req.headers['accept-encoding'] || '');
        const enc = /\bbr\b/.test(ae) ? 'br' : (/\bgzip\b/.test(ae) ? 'gzip' : '');
        if (enc) {
          body = getCompressedPayload(filePath, fileInfo.mtimeMs, enc, content);
          headers['Content-Encoding'] = enc;
          headers['Vary'] = 'Accept-Encoding';
        }
      }
      if (ext === '.apk') {
        headers['Content-Disposition'] = 'attachment; filename="TThonggym.apk"';
      }
      headers['Content-Length'] = body.byteLength;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (err) {
      console.error('[HTTP Error]', err);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal server error');
      }
    }
  });

  server.on('close', () => {
    try {
      db.close();
    } catch {
      // Ignore already-closed db
    }
  });

  return { server, db };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 3456;
  const dbPath = process.env.DB_PATH || DEFAULT_DB_PATH;
  const { server } = createAppServer({ dbPath, seed: true });
  server.listen(port, () => {
    console.log(`GymCoach Pro running at http://localhost:${port}`);
    console.log(`SQLite DB: ${dbPath}`);
  });
}
