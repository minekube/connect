import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { workerConfig } from '../worker.config.mjs';
import worker, { redirects as workerRedirects } from '../worker.mjs';

const origin = 'https://minekube.com';
// worker.mjs runs before Static Assets for every request, so it alone redirects (worker.config.mjs).
const rules = workerRedirects;

test('internal redirects reach a source route in one hop', async () => {
  // astro.config.mjs instantiates Vite plugins and reads the docs tree on import.
  // Assume its @astrojs/sitemap integration emits the index; only a build proves that.
  // scripts/check-llms.mjs verifies the generated Games Markdown route after every build.
  const routes = new Set(['/sitemap-index.xml', '/games.md']);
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
  const docs = await readdir(new URL('../src/content/docs/', import.meta.url), {
    recursive: true,
  });
  for (const file of docs.filter((file) => /\.mdx?$/.test(file))) {
    const page = ('/' + file).replace(/\.mdx?$/, '').replace(/\/index$/, '/');
    routes.add(page);
    // its Markdown twin (scripts/check-llms.mjs checks the generated routes after every build)
    routes.add(page.replace(/\/$/, '') + '.md');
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
  for (const [source, { destination: target }] of rules) {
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
});

test('every request reaches the Worker first, so no _redirects rule is left unread', async () => {
  assert.equal(workerConfig('production').assets.run_worker_first, true);
  assert.equal(workerConfig('canary').assets.run_worker_first, true);
  await assert.rejects(readFile(new URL('../public/_redirects', import.meta.url)), { code: 'ENOENT' });
  for (const [source, { status, destination }] of rules) {
    assert.match(source, /^\/(?!\/)/, source);
    assert.equal(new URL(source, origin).pathname, source, source);
    assert.match(destination, /^(?:\/(?!\/)|https:\/\/)/, source);
    assert.match(String(status), /^(301|302)$/, `house rule: use 301 or 302: ${source}`);
  }
});

test('launch paths preserve status and Location through production routing', async (t) => {
  t.mock.method(globalThis, 'fetch', () =>
    assert.fail('unexpected network fetch')
  );
  const notFound = '<h1>Page not found</h1>';
  const assets = {
    fetch(request) {
      const { pathname } = new URL(request.url);
      if (pathname === '/404') return new Response(notFound);
      // A colliding asset must never shadow the interim Worker redirect.
      if (pathname === '/browser') return new Response('shadowed asset');
      return new Response(null, { status: 404 });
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
    ['/guide/includes/downloads', 301, '/guide/downloads'],
    ['/guide/includes/downloads/', 301, '/guide/downloads'],
    ['/guide/includes/downloads.html', 301, '/guide/downloads'],
    ['/guide/includes/joining', 301, '/guide/joining'],
    ['/guide/includes/joining/', 301, '/guide/joining'],
    ['/guide/includes/joining.html', 301, '/guide/joining'],
    ['/.well-known/llms.txt', 301, '/llms.txt'],
    ['/.well-known/llms-full.txt', 301, '/llms-full.txt'],
    ['/sitemap.xml', 301, '/sitemap-index.xml'],
    ['/plans.md', 301, '/plans'],
    ['/credits', 301, '/blog/minekube-and-akua'],
    ['/credits.md', 301, '/blog/minekube-and-akua'],
    ['/unknown-launch-path', 404, null],
  ];
  for (const [path, status, location] of cases) {
    await t.test(path, async () => {
      const response = await worker.fetch(new Request(new URL(path, origin)), { ASSETS: assets });
      assert.equal(response.status, status);
      assert.equal(response.headers.get('location'), location);
      if (status === 404) assert.equal(await response.text(), notFound);
    });
  }
});

test('connect.minekube.com redirects every path to the same page on minekube.com in one hop', async (t) => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('unexpected network fetch'));
  const assets = {
    fetch() {
      throw new Error('requests on the old host must not reach the asset binding');
    },
  };
  const invite = 'https://discord.com/invite/6vMDqWE';
  const cases = [
    // the old home page was the Connect landing
    ['/', 301, `${origin}/connect/`],
    ['/?ref=x', 301, `${origin}/connect/?ref=x`],
    ['/index.html', 301, `${origin}/connect/`],
    ['/guide/', 301, `${origin}/guide/`],
    ['/guide/quick-start', 301, `${origin}/guide/quick-start`],
    ['/guide/quick-start?ref=x', 301, `${origin}/guide/quick-start?ref=x`],
    ['/guide/quick-start.md', 301, `${origin}/guide/quick-start.md`],
    ['/games/', 301, `${origin}/games/`],
    ['/blog/gate-lite', 301, `${origin}/blog/gate-lite`],
    ['/changelog/', 301, `${origin}/changelog/`],
    ['/llms.txt', 301, `${origin}/llms.txt`],
    ['/feed.rss', 301, `${origin}/feed.rss`],
    ['/_astro/index.css', 301, `${origin}/_astro/index.css`],
    // .html paths and moved pages land on their final URL, not on a second redirect
    ['/guide/quick-start.html', 301, `${origin}/guide/quick-start`],
    ['/guide/connectors/index.html', 301, `${origin}/guide/connectors/`],
    ['/guide/games', 301, `${origin}/games/`],
    ['/games/network', 301, `${origin}/games/hosting/network`],
    ['/sitemap.xml', 301, `${origin}/sitemap-index.xml`],
    ['/plans.md?ref=x', 301, `${origin}/plans?ref=x`],
    // off-site and interim redirects keep their own status and target
    ['/discord', 302, invite],
    ['/browser?ref=x', 302, `${origin}/guide/advertising#browser-hub`],
    // never protocol-relative, never off-site
    ['//evil.example/x', 301, `${origin}/evil.example/x`],
  ];
  for (const [path, status, location] of cases) {
    await t.test(path, async () => {
      const response = await worker.fetch(new Request(`https://connect.minekube.com${path}`), { ASSETS: assets });
      assert.equal(response.status, status);
      assert.equal(response.headers.get('location'), location);
      const head = await worker.fetch(new Request(`https://connect.minekube.com${path}`, { method: 'HEAD' }), { ASSETS: assets });
      assert.equal(head.status, status);
      assert.equal(head.headers.get('location'), location);
      assert.equal(await head.text(), '');
    });
  }
});

test('connect.minekube.com keeps serving the Bedrock verifier metadata the Connect plugin pins', async (t) => {
  const upstream = t.mock.method(globalThis, 'fetch', async () => new Response('{}', { headers: { 'content-type': 'application/json' } }));
  const response = await worker.fetch(
    new Request('https://connect.minekube.com/.well-known/minekube-connect/bedrock-principal-v2.json'),
    { ASSETS: { fetch: () => assert.fail('the metadata must not come from the assets') } }
  );
  assert.equal(response.status, 200);
  assert.equal(upstream.mock.calls[0].arguments[0].url, 'https://watch-connect.minekube.net/.well-known/minekube-connect/bedrock-principal-v2.json');
});
