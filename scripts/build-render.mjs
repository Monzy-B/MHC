import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const project = fileURLToPath(new URL('../', import.meta.url));
const publish = join(project, 'dist/client');
const configuredUrl = process.env.VITE_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL;
if (!configuredUrl) {
  throw new Error('Set VITE_PUBLIC_URL to your public HTTPS URL, or run this build on Render.');
}
const url = new URL(configuredUrl);
if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
  throw new Error('The site URL must be an HTTPS origin with no path, query, or credentials.');
}
const origin = url.origin;
const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
if (verification && !/^[\w-]+$/.test(verification)) {
  throw new Error('GOOGLE_SITE_VERIFICATION must contain only the Google HTML tag content value.');
}
const verificationTag = verification
  ? `<meta name="google-site-verification" content="${verification}">\n`
  : '';

function viteBuild(...args) {
  const result = spawnSync(
    process.execPath, [join(project, 'node_modules/vite/bin/vite.js'), 'build', ...args],
    { cwd: project, env: { ...process.env, VITE_PUBLIC_URL: origin }, stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Vite build failed (status ${result.status}).`);
}

async function writePage(pathname, html) {
  const target = join(publish, pathname, 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
}

viteBuild();
const renderOutput = await mkdtemp(join(project, 'dist/.prerender-'));
try {
  viteBuild('--ssr', 'src/entry-static.ts', '--outDir', renderOutput);
  const { render, searchPages, staticContentPaths } = await import(
    pathToFileURL(join(renderOutput, 'server.bundle.mjs')).href
  );

  const template = await readFile(join(publish, 'index.html'), 'utf8');
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
    throw new Error('The client template is missing its prerender placeholders.');
  }

  const appShell = template
    .replace('<!--app-head-->', '<title>MH Consultancy</title>\n<meta name="robots" content="noindex, nofollow" data-rh="true">')
    .replace('<!--app-html-->', '');
  await writeFile(join(publish, 'app-shell.html'), appShell);
  await writePage('/admin', appShell);
  await writePage('/admin/login', appShell);

  for (const pathname of staticContentPaths) {
    const page = await render(pathname, origin);
    if (page.status !== 200 || !page.html || !page.head.includes('rel="canonical"')) {
      throw new Error(`Could not prerender a canonical page for ${pathname}.`);
    }
    const heroPreload = pathname === '/'
      ? '<link rel="preload" as="image" href="/assets/mh-hero-earth-at-dawn.webp">\n'
      : '';
    const noScript = '<noscript><style>main [style*="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript>\n';
    const html = template
      .replace('id="app"', `id="app" data-mh-static-path="${pathname}"`)
      .replace('<!--app-head-->', () => (pathname === '/' ? verificationTag : '') + heroPreload + noScript + page.head)
      .replace('<!--app-html-->', () => page.html);
    await writePage(pathname, html);
  }

  await writeFile(join(publish, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`);
  const entries = searchPages.map(({ path }) => `  <url><loc>${origin}${path}</loc></url>`);
  await writeFile(join(publish, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'));
  console.info(`Prerendered ${staticContentPaths.length} public pages for ${origin} and added ${searchPages.length} sitemap URLs.`);
} finally {
  await rm(renderOutput, { recursive: true, force: true });
}
