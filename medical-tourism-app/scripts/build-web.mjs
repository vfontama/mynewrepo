// Builds the web version into ../docs, ready for any static host, including a sub-folder.
import { execSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const docs = join(root, '..', 'docs');
const { appName } = JSON.parse(readFileSync(join(root, 'concierge.config.json'), 'utf8'));

execSync('npx expo export --platform web --output-dir dist --clear', { cwd: root, stdio: 'inherit' });

// Expo writes absolute paths. Make them relative so the app works from any folder.
const jsDir = join(dist, '_expo', 'static', 'js', 'web');
for (const file of readdirSync(jsDir).filter((f) => f.endsWith('.js'))) {
  const path = join(jsDir, file);
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll('"/assets/node_modules/', '"./assets/lib/'));
}

renameSync(join(dist, 'assets', 'node_modules'), join(dist, 'assets', 'lib')); // some hosts skip node_modules

const head = `
    <meta name="description" content="Find hospitals in India, Turkey, China and South Africa, and plan your trip." />
    <meta name="theme-color" content="#171D63" />
    <meta name="apple-mobile-web-app-title" content="${appName}" />
    <link rel="apple-touch-icon" href="./icon.png" />
    <link rel="manifest" href="./manifest.json" />
    <style>:focus-visible{outline:3px solid #FFB224!important;outline-offset:2px}input:focus-visible,textarea:focus-visible{outline:none!important}</style>
  </head>`;
const index = join(dist, 'index.html');
writeFileSync(
  index,
  readFileSync(index, 'utf8')
    .replaceAll('="/', '="./')
    .replace('initial-scale=1, ', 'initial-scale=1, viewport-fit=cover, ')
    .replace('</head>', head),
);
writeFileSync(
  join(dist, 'manifest.json'),
  JSON.stringify({
    name: appName, short_name: appName, start_url: './index.html', display: 'standalone',
    background_color: '#171D63', theme_color: '#171D63',
    icons: [{ src: './icon.png', sizes: '1024x1024', type: 'image/png' }],
  }),
);
cpSync(join(root, 'assets', 'icon.png'), join(dist, 'icon.png'));
writeFileSync(join(dist, '.nojekyll'), ''); // GitHub Pages otherwise drops the _expo folder
rmSync(docs, { recursive: true, force: true });
cpSync(dist, docs, { recursive: true });
console.log(`Built ${docs}`);
