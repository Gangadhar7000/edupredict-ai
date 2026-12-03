import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { env } from './server/config/env.ts';
import { closeDatabase, initDatabase } from './server/db.ts';
import { seedDatabase } from './server/seed.ts';
import { apiErrorHandler, apiNotFoundHandler } from './server/middleware/errorHandler.ts';
import { apiRouter } from './server/routes/index.ts';
import { logger } from './server/utils/logger.ts';

async function createServer(): Promise<void> {
  // Initialize sql.js SQLite database and seed demo data on startup
  await initDatabase();
  await seedDatabase();

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Mount backend API routes
  app.use('/api', apiRouter);
  app.use('/api', apiNotFoundHandler);
  app.use('/api', apiErrorHandler);

  if (!env.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(env.projectRoot, 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');

    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
    }

    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
        return;
      }
      res.status(404).send('Production build not found. Run "npm run build" first.');
    });
  }

  const server = app.listen(env.port, env.host, () => {
    logger.info(
      `EduPredict AI server running in ${env.nodeEnv} mode at http://${env.host}:${env.port}`
    );
  });

  const shutdown = (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      closeDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

createServer().catch((error: unknown) => {
  logger.error('Failed to start EduPredict AI server', error);
  closeDatabase();
  process.exit(1);
});
