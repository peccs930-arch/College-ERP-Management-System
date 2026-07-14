import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import apiRouter from './src/server/routes.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Print request logs
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // Mount API endpoints
  app.use('/api', apiRouter);

  // Serve Frontend
  if (process.env.NODE_ENV !== 'production') {
    // Development Mode: Mount Vite as middleware
    console.log('Starting Express server in DEVELOPMENT mode with Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Serve compiled static files
    console.log('Starting Express server in PRODUCTION mode...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=============================================================`);
    console.log(`🚀 College ERP Management Server successfully running!`);
    console.log(`💻 Local Access: http://localhost:${PORT}`);
    console.log(`=============================================================`);
  });
}

startServer().catch((error) => {
  console.error('Fatal error while starting ERP server:', error);
});
