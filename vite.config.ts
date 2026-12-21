import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const ROOT_CONFIG_FILES = [
  '.env.example',
  '.gitignore',
  'index.html',
  'metadata.json',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
];

function collectWorkspaceFiles(rootDir: string): Record<string, string> {
  const files: Record<string, string> = {};

  for (const relPath of ROOT_CONFIG_FILES) {
    const absPath = path.resolve(rootDir, relPath);
    if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
      files[relPath] = fs.readFileSync(absPath, 'utf8');
    }
  }

  const walkSrc = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, {withFileTypes: true});
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') {
          continue;
        }
        walkSrc(fullPath);
      } else if (entry.isFile()) {
        const relPath = path.relative(rootDir, fullPath).split(path.sep).join('/');
        if (/\.(ts|tsx|js|jsx|css|html|json|d\.ts)$/i.test(entry.name)) {
          files[relPath] = fs.readFileSync(fullPath, 'utf8');
        }
      }
    }
  };

  walkSrc(path.resolve(rootDir, 'src'));
  return files;
}

export default defineConfig(() => {
  const virtualWorkspaceId = 'virtual:jtk-workspace-files';
  const resolvedVirtualWorkspaceId = '\0' + virtualWorkspaceId;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'jtk-workspace-export',
        resolveId(id: string) {
          if (id === virtualWorkspaceId) {
            return resolvedVirtualWorkspaceId;
          }
        },
        load(id: string) {
          if (id === resolvedVirtualWorkspaceId) {
            const files = collectWorkspaceFiles(__dirname);
            return `export const WORKSPACE_FILES = ${JSON.stringify(files)};`;
          }
        },
      },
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
