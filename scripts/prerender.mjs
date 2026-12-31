// Writes a real HTML file for every page, so each address opens on any static
// host and search engines can read it. Runs at the end of `npm run build`.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const serverDir = path.join(root, 'dist-ssr');

const { ALL_PAGES, render, renderHead, renderSitemap } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
);

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const HEAD = /<!--seo-->[\s\S]*<!--\/seo-->/;
const ROOT = '<div id="root"></div>';
if (!HEAD.test(template) || !template.includes(ROOT)) {
  throw new Error('index.html is missing the seo markers or the root element');
}

for (const page of ALL_PAGES) {
  const html = template
    .replace(HEAD, () => renderHead(page))
    .replace(ROOT, () => `<div id="root">${render(page.path)}</div>`);
  const file = path.join(dist, page.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}
await writeFile(path.join(dist, 'sitemap.xml'), renderSitemap());
await rm(serverDir, { recursive: true, force: true });
console.log(`Prerendered ${ALL_PAGES.length} pages and sitemap.xml`);
