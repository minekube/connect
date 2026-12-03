import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { slug } from 'github-slugger';
import { isLlmsPage, mdPath } from '../src/plugins/llms-routes.mjs';
import { workerConfig } from '../worker.config.mjs';
import worker from '../worker.mjs';

const origin = 'https://connect.minekube.com';
const text = await readFile(
  new URL('../public/_redirects', import.meta.url),
  'utf8'
);

function parseRules() {
  const rules = new Map();
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const fields = line.split(/\s+/);
    assert.equal(
      fields.length,
      3,
      `house rule: specify source, target and explicit status: ${line}`
    );
    const [source, target, status] = fields;
    assert.doesNotMatch(
      source,
      /\*|\/:[^/]+/,
      `splat/placeholder rules are not modelled by this test; extend the test first: ${line}`
    );
    assert.match(source, /^\/(?!\/)/, line);
    assert.equal(new URL(source, origin).pathname, source, line);
    assert.match(target, /^(?:\/(?!\/)|https?:\/\/)/, line);
    const url = new URL(target, origin);
    if (target.startsWith('/')) assert.equal(url.origin, origin, line);
    assert.match(
      status,
      /^(301|302)$/,
      `house rule: use 301 or 302 for Static Assets redirects: ${line}`
    );
    assert.ok(!rules.has(source), `duplicate redirect: ${source}`);
    rules.set(source, { target, status: Number(status) });
  }
  return rules;
}

async function sourceRoutes() {
  // astro.config.mjs instantiates Vite plugins and reads the docs tree on import.
  // Assume its @astrojs/sitemap integration emits the index; only a build proves that.
  const routes = new Set(['/sitemap-index.xml']);
  const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
  const publicFiles = await readdir(publicDir, {
    recursive: true,
    withFileTypes: true,
  });
  for (const entry of publicFiles.filter((entry) => entry.isFile())) {
    const path =
      '/' +
      relative(publicDir, `${entry.parentPath}/${entry.name}`)
        .split('\\')
        .join('/');
    if (!['/_headers', '/_redirects', '/.assetsignore'].includes(path))
      routes.add(path);
  }
  const docsDir = new URL('../src/content/docs/', import.meta.url);
  const docs = await readdir(docsDir, { recursive: true });
  for (const file of docs.filter((file) => /\.mdx?$/.test(file))) {
    routes.add(('/' + file).replace(/\.mdx?$/, '').replace(/\/index$/, '/'));
    if (
      basename(file).startsWith('_') ||
      file.split('/').some((part) => part.startsWith('.'))
    )
      continue;
    const { frontmatter } = parseFrontmatter(
      await readFile(new URL(file, docsDir), 'utf8')
    );
    const id =
      frontmatter.slug ||
      file
        .replace(/\.mdx?$/, '')
        .split('/')
        .map((part) => slug(part))
        .join('/')
        .replace(/\/index$/, '');
    if (isLlmsPage(id, frontmatter.draft)) routes.add(mdPath(id));
  }
  const pages = await readdir(new URL('../src/pages/', import.meta.url), {
    recursive: true,
  });
  for (const file of pages.filter(
    (file) => /\.(ts|astro)$/.test(file) && !file.includes('[')
  )) {
    routes.add(
      ('/' + file).replace(/\.(ts|astro)$/, '').replace(/\/index$/, '/')
    );
  }
  return routes;
}

function checkRedirects(rules, routes) {
  for (const [source, { target }] of rules) {
    const url = new URL(target, origin);
    if (url.origin !== origin) continue;
    assert.ok(
      !rules.has(url.pathname),
      `redirect chain or loop: ${source} -> ${target}`
    );
    assert.ok(
      routes.has(url.pathname),
      `missing target: ${source} -> ${target}`
    );
  }
}

const routes = await sourceRoutes();

test('internal redirects reach a source route in one hop', () => {
  checkRedirects(parseRules(), routes);
});

test('redirect targets include only generated Markdown twins', () => {
  const redirectTo = (target) =>
    checkRedirects(new Map([['/old', { target }]]), routes);
  redirectTo('/changelog.md');
  assert.throws(() => redirectTo('/guide/downloads.md'), /missing target/);
});

test('launch paths preserve status and Location through production routing', async (t) => {
  t.mock.method(globalThis, 'fetch', () =>
    assert.fail('unexpected network fetch')
  );
  const rules = parseRules();
  const workerFirst = workerConfig('production').assets.run_worker_first.map(
    (glob) =>
      new RegExp(
        '^' +
          glob
            .split('*')
            .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('.*') +
          '$'
      )
  );
  const notFound = '<h1>Page not found</h1>';
  const assets = {
    fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/404') return new Response(notFound);
      // A colliding asset must never shadow the interim Worker redirect.
      if (pathname === '/browser') return new Response('shadowed asset');
      const rule = rules.get(pathname);
      return rule
        ? new Response(null, {
            status: rule.status,
            headers: { location: rule.target },
          })
        : new Response(null, { status: 404 });
    },
  };
  const invite = 'https://discord.com/invite/6vMDqWE';
  const cases = [
    ['/browser', 302, '/guide/advertising#browser-hub'],
    ['/discord', 302, invite],
    ['/discord/', 302, invite],
    ['/guide/changelog', 301, '/changelog/'],
    ['/guide/changelog/', 301, '/changelog/'],
    ['/guide/changelog.html', 301, '/changelog/'],
    ['/.well-known/llms.txt', 301, '/llms.txt'],
    ['/.well-known/llms-full.txt', 301, '/llms-full.txt'],
    ['/sitemap.xml', 301, '/sitemap-index.xml'],
    ['/plans.md', 301, '/plans'],
    ['/credits', 301, '/blog/'],
    ['/credits.md', 301, '/blog/'],
    ['/unknown-launch-path', 404, null],
  ];
  for (const [path, status, location] of cases) {
    await t.test(path, async () => {
      const request = new Request(new URL(path, origin));
      const check = (response) => {
        assert.equal(response.status, status);
        assert.equal(response.headers.get('location'), location);
      };
      const asset = assets.fetch(request);
      // Only /browser intentionally has no Static Assets redirect.
      if (status !== 404 && path !== '/browser') check(asset);
      const response =
        workerFirst.some((pattern) => pattern.test(path)) ||
        asset.status === 404
          ? await worker.fetch(request, { ASSETS: assets })
          : asset;
      check(response);
      if (status === 404) assert.equal(await response.text(), notFound);
    });
  }
});
