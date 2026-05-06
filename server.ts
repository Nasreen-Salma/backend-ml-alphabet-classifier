import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { spawn } from 'child_process';
import path from 'path';

async function startServer() {
  const app = express();
  const PORT = 3000;
  const PYTHON_PORT = 8000;

  console.log('Starting Python Backend...');
  const pythonProcess = spawn('uvicorn', ['app:app', '--host', '0.0.0.0', '--port', PYTHON_PORT.toString()], {
    shell: true,
    stdio: 'inherit'
  });

  pythonProcess.on('error', (err) => {
    console.error('Failed to start Python process:', err);
  });

  // API Proxy - must come before Vite middleware
  app.use('/predict', createProxyMiddleware({
    target: `http://localhost:${PYTHON_PORT}`,
    changeOrigin: true,
  }));

  if (process.env.NODE_ENV !== 'production') {
    console.log('Initializing Vite Middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: Serve static files from 'dist'
    // Actually, following the user's request, uvicorn will be the main entry in prod
    // but we can also serve it here if node is the entry.
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Development server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
