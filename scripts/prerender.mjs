// Se ejecuta al final de `npm run build`.
// 1. Escribe el contenido de la página dentro del HTML, en cada idioma:
//    dist/index.html (es), dist/index-en.html y dist/index-ca.html.
//    El servidor (public/.htaccess) sirve index-en.html para ?lang=en, etc.
// 2. Pone la fecha de hoy en el sitemap.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const SITE_URL = 'https://ainabarca.com/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const { render, getSiteConfig } = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
);

const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const escapeAttr = (value) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escapeText = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function replaceOnce(html, pattern, replacement, label) {
  const found = typeof pattern === 'string' ? html.includes(pattern) : pattern.test(html);
  if (!found) {
    throw new Error(`prerender: no se encontró ${label} en index.html`);
  }
  return html.replace(pattern, replacement);
}

function setMeta(html, attr, name, content) {
  const pattern = new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);
  return replaceOnce(html, pattern, `$1${escapeAttr(content)}$2`, `${attr}="${name}"`);
}

const locales = {
  es: { file: 'index.html', url: SITE_URL, ogLocale: 'es_ES' },
  en: { file: 'index-en.html', url: `${SITE_URL}?lang=en`, ogLocale: 'en_US' },
  ca: { file: 'index-ca.html', url: `${SITE_URL}?lang=ca`, ogLocale: 'ca_ES' },
};

for (const [locale, { file, url, ogLocale }] of Object.entries(locales)) {
  const config = getSiteConfig(locale);
  let html = template;

  html = replaceOnce(html, /<html lang="[^"]*">/, `<html lang="${locale}">`, '<html lang>');
  html = replaceOnce(
    html,
    /<title>[^<]*<\/title>/,
    `<title>${escapeText(config.siteTitle)}</title>`,
    '<title>',
  );
  html = setMeta(html, 'name', 'description', config.siteDescription);
  html = replaceOnce(
    html,
    /(<link rel="canonical" href=")[^"]*(")/,
    `$1${url}$2`,
    'canonical',
  );
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:locale', ogLocale);
  html = setMeta(html, 'property', 'og:title', config.socialTitle);
  html = setMeta(html, 'property', 'og:description', config.socialDescription);
  html = setMeta(html, 'property', 'og:image:alt', config.socialImageAlt);
  html = setMeta(html, 'name', 'twitter:title', config.socialTitle);
  html = setMeta(html, 'name', 'twitter:description', config.socialDescription);
  html = replaceOnce(
    html,
    '<div id="root"></div>',
    () => `<div id="root">${render(locale)}</div>`,
    '<div id="root">',
  );

  await writeFile(path.join(dist, file), html);
  console.log(`prerender: ${file} (${locale})`);
}

const sitemapPath = path.join(dist, 'sitemap.xml');
const today = new Date().toISOString().slice(0, 10);
const sitemap = await readFile(sitemapPath, 'utf8');
await writeFile(
  sitemapPath,
  sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`),
);
console.log(`prerender: sitemap.xml con fecha ${today}`);

await rm(ssrDir, { recursive: true, force: true });
