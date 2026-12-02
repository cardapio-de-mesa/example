import { mkdir, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = join('dist', 'cloudflare');
const menu = join(output, 'exemplo');

await mkdir(menu, { recursive: true });
await rename(join(output, 'index.html'), join(menu, 'index.html'));
await writeFile(join(output, '_redirects'), '/ /exemplo/ 302\n');
await writeFile(join(output, '_headers'), '/_astro/*\n  Cache-Control: public, max-age=31536000, immutable\n');
await writeFile(
  join(output, '404.html'),
  '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Página não encontrada</title><h1>Página não encontrada</h1><a href="/exemplo/">Abrir o cardápio</a></html>\n',
);
