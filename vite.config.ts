import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Emit a self-contained standalone claritymed.html with inlined CSS and JS
          const distIndex = path.join(distDir, 'index.html');
          const assetsDir = path.join(distDir, 'assets');
          if (fs.existsSync(distIndex) && fs.existsSync(assetsDir)) {
            let html = fs.readFileSync(distIndex, 'utf8');
            const assetFiles = fs.readdirSync(assetsDir);
            const cssTags: string[] = [];
            const jsTags: string[] = [];

            for (const file of assetFiles) {
              if (file.endsWith('.css')) {
                const css = fs
                  .readFileSync(path.join(assetsDir, file), 'utf8')
                  .replace(/<\/style/gi, '<\\/style');
                cssTags.push(`<style>${css}</style>`);
              } else if (file.endsWith('.js')) {
                const js = fs
                  .readFileSync(path.join(assetsDir, file), 'utf8')
                  .replace(/<\/script/gi, '<\\/script');
                jsTags.push(`<script type="module">${js}</script>`);
              }
            }

            const inlineCssBlock = `  ${cssTags.join('\n  ')}\n  </head>`;
            const inlineJsBlock = `  ${jsTags.join('\n  ')}\n  </body>`;

            html = html
              .replace(/<script\b[^>]*src="\/assets\/[^"]+"[^>]*><\/script>/gi, '')
              .replace(/<link\b[^>]*href="\/assets\/[^"]+"[^>]*>/gi, '')
              .replace('</head>', () => inlineCssBlock)
              .replace('</body>', () => inlineJsBlock);

            fs.writeFileSync(path.resolve(__dirname, 'claritymed.html'), html, 'utf8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
