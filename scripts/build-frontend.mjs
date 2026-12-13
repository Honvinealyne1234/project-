import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendDir = path.join(projectRoot, 'frontend');
const outputDir = path.join(projectRoot, 'dist');
const apiUrl = (process.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

if (process.env.VERCEL && !apiUrl) {
  throw new Error('Set VITE_API_URL in the Vercel project environment, for example https://your-backend.example.com/api.');
}

if (apiUrl) {
  let parsed;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error('VITE_API_URL must be an absolute URL ending in /api.');
  }
  const localDevelopment = ['localhost', '127.0.0.1'].includes(parsed.hostname);
  if ((parsed.protocol !== 'https:' && !(localDevelopment && parsed.protocol === 'http:')) || !parsed.pathname.replace(/\/+$/, '').endsWith('/api') || parsed.search || parsed.hash) {
    throw new Error('VITE_API_URL must use HTTPS and end in /api (HTTP is allowed for localhost development).');
  }
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

for (const filename of ['index.html', 'app.js', 'pwa.js', 'manifest.json', 'service-worker.js', 'offline.html']) {
  await cp(path.join(frontendDir, filename), path.join(outputDir, filename));
}
await cp(path.join(frontendDir, 'icons'), path.join(outputDir, 'icons'), { recursive: true });
await writeFile(
  path.join(outputDir, 'config.js'),
  `window.LOAN_API_BASE = ${JSON.stringify(apiUrl)};\n`,
  'utf8'
);

console.log(`Frontend built at ${path.relative(projectRoot, outputDir)}.`);
console.log(apiUrl ? `API base configured: ${new URL(apiUrl).origin}/…` : 'VITE_API_URL is empty; local same-origin API fallback will be used.');
