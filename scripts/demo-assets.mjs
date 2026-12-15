import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';

// Keep the browser ESM chunks beside their relative WASM and data URLs.
const root = 'node_modules/@electric-sql/pglite';
const dest = 'public/pglite';
mkdirSync(dest, { recursive: true });
for (const name of readdirSync(`${root}/dist`)) {
  if (/^(index\.js|chunk-.*\.js|pglite\.(data|wasm))$/.test(name)) {
    copyFileSync(`${root}/dist/${name}`, `${dest}/${name}`);
  }
}
copyFileSync(`${root}/LICENSE`, `${dest}/LICENSE`);
