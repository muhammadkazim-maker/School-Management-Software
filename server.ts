import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const distDir = path.join(__dirname, 'dist');
const staticDir =
  process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html'))
    ? distDir
    : __dirname;

const ALLOWED_ROOT_FILES = new Set([
  'index.html',
  'discipline.html',
  'issues.html',
  'manifest.json',
  'discipline-manifest.json',
  'sw.js',
  'discipline-sw.js',
]);

const app = express();

// Match original server.py no-cache headers for instant live updates
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Serve static assets directory
app.use(
  '/assets',
  express.static(path.join(staticDir, 'assets'), {
    etag: false,
    lastModified: false,
    index: false,
  }),
);

// Root serves index.html
app.get('/', (_req: Request, res: Response) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

// Serve allowlisted root HTML, manifest, and service worker files only
app.get('/:file', (req: Request, res: Response, next: NextFunction) => {
  const fileName = req.params.file;
  if (typeof fileName === 'string' && ALLOWED_ROOT_FILES.has(fileName)) {
    const filePath = path.join(staticDir, fileName);
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
      return;
    }
  }
  next();
});

app.use((_req: Request, res: Response) => {
  res.status(404).send('Not Found');
});

app.listen(PORT, HOST, () => {
  console.log(`School Discipline Tracker running at http://${HOST}:${PORT}`);
});
