// server.ts
import express, { Request, Response } from 'express';
// Use require so we don't hit the .default issue after CJS compilation
const next = require('next');
//import { createProxyMiddleware } from 'http-proxy-middleware';
import { resolveComponents as drupalHandler, postRoiFormSubmission } from './src/api/drupal';
//import { resolveComponents as drupalHandler } from "./src/server/drupal";


const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev });
const handle = app.getRequestHandler();

async function start() {
  await app.prepare();

  const server = express();

  server.use(express.json());
  // Simple request logger
  server.use((req: Request, res: Response, nextMiddleware) => {
    nextMiddleware();
  });

  // Health check endpoint
  server.get('/healthz', (_req: Request, res: Response) =>
    res.json({ status: 'ok' })
  );

 server.get("/api/getContent/*", async (req, res) => {
  try {
    const data = await drupalHandler(req.url);
    return res.json(data);
  } catch (error) {
    console.error("Error in /api/getContent/V1/* route:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

  // ✅ Handle POST to /api/portContent
  server.post('/api/postContent/V1/webform', async (req: Request, res: Response) => {
    try {
    const result = await postRoiFormSubmission(req.body);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
  });

  // Let Next.js handle everything else
server.all('*', (req: Request, res: Response) => {
  console.log('Default Triggered');
  // Block certain well-known requests
  if (
    req.path.startsWith('/.well-known') ||
    req.path.includes('com.chrome.devtools.json')
  ) {
    return res.status(404).send('Not Found');
  }
  return handle(req, res);
});


  server.listen(port, () => {
    console.log(`> Server ready at http://localhost:${port} - dev=${dev}`);
  });
}

start().catch((err) => {
  console.error('Server start error:', err);
  process.exit(1);
});
