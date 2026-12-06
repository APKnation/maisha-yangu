import { defineConfig } from 'vite';
import { angular } from '@angular/vite-plugin';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
  plugins: [
    angular(),
    {
      name: 'spa-fallback',
      configureServer(server) {
        const indexHtml = fs.readFileSync(
          path.join(process.cwd(), 'src', 'index.html'),
          'utf-8',
        );

        server.middlewares.use((req, res, next) => {
          const url = req.url!;

          // Let API calls pass through to the backend (port 3000)
          if (url.startsWith('/api') || url.startsWith('/auth')) {
            return next();
          }

          // Let static asset requests (files with extensions) pass through
          if (url.includes('.')) {
            return next();
          }

          // SPA fallback: serve index.html for all Angular client routes
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html');
          res.end(indexHtml);
        });
      },
    },
  ],
});
