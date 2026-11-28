import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import express from 'express';
import { defineConfig } from 'vite';
import { handleGachaUrlImport, handleActiveBanners } from './src/server/apiHandler.ts';

// Single source of truth for the app version: package.json
const APP_VERSION: string = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')).version;

// GitHub repo ("owner/name") whose Releases the in-app update checker reads.
// GitHub Actions sets GITHUB_REPOSITORY to the repo being built, so official builds
// check their own repo automatically, even after moving to another account.
// UPDATE_REPO can override it for local builds; empty disables update checks.
const UPDATE_REPO: string = (process.env.UPDATE_REPO || process.env.GITHUB_REPOSITORY || '').trim();

export default defineConfig(() => {
  return {
    base: './',
    define: {
      __APP_VERSION__: JSON.stringify(APP_VERSION),
      __UPDATE_REPO__: JSON.stringify(UPDATE_REPO),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'api-server',
        configureServer(server) {
          server.middlewares.use(express.json({ limit: '10mb' }));

          const polyfillResponse = (res: any) => {
            if (!res.status) {
              res.status = function (code: number) {
                this.statusCode = code;
                return this;
              };
            }
            if (!res.json) {
              res.json = function (data: any) {
                this.setHeader('Content-Type', 'application/json');
                this.end(JSON.stringify(data));
                return this;
              };
            }
          };

          server.middlewares.use('/api/gacha/import-url', (req, res) => {
            polyfillResponse(res);
            handleGachaUrlImport(req as any, res as any);
          });
          server.middlewares.use('/api/banners/active', (req, res) => {
            polyfillResponse(res);
            handleActiveBanners(req as any, res as any);
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
