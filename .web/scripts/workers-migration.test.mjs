import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { forGames } from '../games-switch.mjs';
import worker from '../worker.mjs';
import { normalizePagesResponse } from '../worker-response.mjs';
import { isWorkerFirst, workerConfig } from '../worker.config.mjs';

// each test says which position of the switch it is about; without that it is off, also while the build has it on
delete process.env.MINEKUBE_GAMES;

const workerFirst = ['/*', '!/_astro/*', '!/images/*', '!/films/*'];

const hasHeaderRule = (headers, path, name, value) => {
  const start = headers.indexOf(`${path}\n`);
  const end = headers.indexOf('\n\n', start);
  const rule = headers.slice(start, end === -1 ? undefined : end);
  return rule.includes(
    value === undefined
      ? `  ${name}`
      : `  ${name}: ${value}`
  );
};

test('production and canary Workers preserve the Connect Pages contract', async () => {
  const production = workerConfig('production');
  const canary = workerConfig('canary');
  const headers = await readFile(
    new URL('../public/_headers', import.meta.url),
    'utf8'
  );
  const packageJson = JSON.parse(
    await readFile(new URL('../package.json', import.meta.url), 'utf8')
  );
  const shared = {
    compatibility_date: '2026-08-07',
    main: './worker.mjs',
    assets: {
      binding: 'ASSETS',
      run_worker_first: workerFirst,
    },
  };

  assert.equal(packageJson.devDependencies.wrangler, '4.168.0');
  assert.equal(
    packageJson.scripts['test:worker'],
    'node --test scripts/workers-migration.test.mjs scripts/check-switch.test.mjs'
  );
  assert.equal(
    packageJson.scripts['deploy:worker'],
    'node scripts/check-switch.mjs && bun run build && wrangler deploy'
  );
  assert.equal(
    packageJson.scripts['deploy:worker:canary'],
    'CONNECT_DOCS_TARGET=canary bun run build && wrangler deploy'
  );
  assert.throws(() => workerConfig('staging'), /CONNECT_DOCS_TARGET/);
  assert.throws(() => workerConfig('constructor'), /CONNECT_DOCS_TARGET/);

  // astro build writes the Worker bundle to dist/worker/; it must not be published as assets
  const assetsIgnore = await readFile(
    new URL('../public/.assetsignore', import.meta.url),
    'utf8'
  );
  assert.ok(assetsIgnore.split('\n').includes('/worker/'));

  for (const config of [production, canary]) {
    assert.equal(config.compatibility_date, shared.compatibility_date);
    assert.equal(config.main, shared.main);
    assert.deepEqual(config.assets, shared.assets);
  }

  assert.equal(production.name, 'connect-minekube-worker');
  assert.equal(production.workers_dev, false);
  assert.equal(production.preview_urls, false);
  // The token of the deployment may only change these Workers, not their domains. Those are set up in the dashboard.
  assert.equal(production.routes, undefined);

  assert.equal(canary.name, 'connect-minekube-worker-canary');
  assert.equal(canary.workers_dev, false);
  assert.equal(canary.preview_urls, false);
  assert.equal(canary.routes, undefined);

  assert.match(
    headers,
    /\/\*\n  Access-Control-Allow-Origin: \*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin/
  );

  // connect.minekube.com redirects only where somebody says so: before minekube.com is switched it would be a loop
  for (const unset of [undefined, '']) {
    if (unset === undefined) delete process.env.CONNECT_OLD_HOSTS;
    else process.env.CONNECT_OLD_HOSTS = unset;
    assert.deepEqual(workerConfig('production').vars, { OLD_HOSTS: 'serve', MINEKUBE_GAMES: 'off' });
  }
  for (const stage of ['serve', 'try', 'redirect']) {
    process.env.CONNECT_OLD_HOSTS = stage;
    assert.deepEqual(workerConfig('production').vars, { OLD_HOSTS: stage, MINEKUBE_GAMES: 'off' });
  }
  process.env.MINEKUBE_GAMES = 'on';
  assert.equal(workerConfig('production').vars.MINEKUBE_GAMES, 'on');
  process.env.MINEKUBE_GAMES = 'yes';
  assert.throws(() => workerConfig('production'), /MINEKUBE_GAMES/);
  delete process.env.MINEKUBE_GAMES;
  process.env.CONNECT_OLD_HOSTS = 'off';
  assert.throws(() => workerConfig('production'), /CONNECT_OLD_HOSTS/);
  delete process.env.CONNECT_OLD_HOSTS;

  for (const path of ['/', '/gate/lite', '/feed.rss', '/.well-known/minekube-connect/x']) assert.ok(isWorkerFirst(path), path);
  for (const path of ['/_astro/index.css', '/images/lit.svg', '/films/gate.mp4']) assert.ok(!isWorkerFirst(path), path);

  for (const path of ['/connect/*', '/changelog/*', '/*.html']) {
    assert.equal(
      hasHeaderRule(headers, path, 'Content-Type'),
      false,
      `${path} must not overlap generated Markdown route content types`
    );
  }

  for (const [path, name, value] of [
    ['/*.css', 'Content-Type', 'text/css; charset=utf-8'],
    ['/*.js', 'Content-Type', 'application/javascript'],
    ['/feed.rss', 'Content-Type', 'application/rss+xml; charset=utf-8'],
    ['/changelog.rss', 'Content-Type', 'application/rss+xml; charset=utf-8'],
    ['/install', 'Content-Type', 'text/plain; charset=utf-8'],
    ['/install.ps1', 'Content-Type', 'text/plain; charset=utf-8'],
    ['/*.jpeg', 'cache-control', 'public, max-age=14400, must-revalidate'],
  ]) {
    assert.equal(
      hasHeaderRule(headers, path, name, value),
      true,
      `missing ${name} header rule for ${path}`
    );
  }

  assert.equal(
    hasHeaderRule(
      headers,
      '/*.md',
      'Content-Type',
      'text/markdown; charset=utf-8'
    ),
    true,
    'Markdown routes must set one exact Markdown content type'
  );
});

test('the Worker preserves Pages response headers and redirect metadata', async () => {
  const html = normalizePagesResponse(
    new Response('<!doctype html>', {
      headers: { 'content-type': 'text/html' },
    })
  );
  assert.equal(html.headers.get('access-control-allow-origin'), '*');
  assert.equal(html.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(html.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(
    html.headers.get('referrer-policy'),
    'strict-origin-when-cross-origin'
  );

  const encoded = normalizePagesResponse(
    new Response('already encoded', {
      headers: { 'content-type': 'Text/Plain; Charset=UTF-8' },
    })
  );
  assert.equal(
    encoded.headers.get('content-type'),
    'Text/Plain; Charset=UTF-8'
  );

  const missing = normalizePagesResponse(
    new Response('missing', {
      status: 404,
      headers: {
        'cache-control': 'public, max-age=0, must-revalidate',
        'content-type': 'text/html',
      },
    })
  );
  assert.equal(missing.headers.get('cache-control'), 'no-store');

  const redirect = normalizePagesResponse(
    new Response('redirecting', {
      status: 301,
      headers: {
        location: '/changelog/',
        'content-type': 'text/plain',
      },
    })
  );
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get('location'), '/changelog/');
  assert.equal(redirect.headers.get('content-type'), 'text/plain; charset=utf-8');

  const assetRedirect = normalizePagesResponse(
    new Response(null, {
      status: 302,
      headers: { location: 'https://discord.com/invite/6vMDqWE' },
    })
  );
  assert.equal(
    assetRedirect.headers.get('location'),
    'https://discord.com/invite/6vMDqWE'
  );
  assert.equal(
    assetRedirect.headers.get('content-type'),
    'text/plain;charset=UTF-8'
  );
});

// Static Assets with these files; it sends an address with a missing or an extra slash to the right one,
// which a request follows unless it says it doesn't, as in the Workers runtime
const site = (...files) => ({
  fetch(request) {
    const { pathname } = new URL(request.url);
    if (files.includes(pathname)) return new Response(pathname);
    const other = pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`;
    if (!files.includes(other)) return new Response(null, { status: 404 });
    return request.redirect === 'manual'
      ? new Response(null, { status: 307, headers: { location: other } })
      : new Response(other);
  },
});
const ask = (url, ASSETS, { OLD_HOSTS = 'redirect', MINEKUBE_GAMES, ...init } = {}) =>
  worker.fetch(new Request(url, { redirect: 'manual', ...init }), { ASSETS, OLD_HOSTS, MINEKUBE_GAMES });

test('a moved page redirects once, to its address with the right slash, and keeps the query', async () => {
  const assets = site('/connect/quick-start', '/connect/connectors/', '/connect/advertising', '/gate/', '/plans', '/');
  for (const [url, status, location] of [
    ['https://connect.minekube.com/guide/quick-start?a=1', 301, 'https://minekube.com/connect/quick-start?a=1'],
    ['https://connect.minekube.com/guide/connectors', 301, 'https://minekube.com/connect/connectors/'],
    ['https://connect.minekube.com/guide/connectors/index.html', 301, 'https://minekube.com/connect/connectors/'],
    ['https://connect.minekube.com/browser/some-server?a=1', 302, 'https://minekube.com/connect/advertising?a=1#browser-hub'],
    ['https://www.minekube.com/', 301, 'https://minekube.com/'],
    ['https://minekube.dev/plans/', 301, 'https://minekube.com/plans'],
    ['https://minekube.com/guide/quick-start?a=1', 301, '/connect/quick-start?a=1'],
    ['https://minekube.com/gate/index.html', 301, '/gate/'],
    ['https://minekube.com/plans.md', 301, '/plans'],
    ['https://minekube.com/plans/?a=1', 301, '/plans?a=1'],
    ['https://minekube.com/index.html', 301, '/'],
    ['https://minekube.com/discord', 302, 'https://discord.com/invite/6vMDqWE'],
    ['https://connect.minekube.com/discord/', 302, 'https://discord.com/invite/6vMDqWE'],
  ]) {
    const response = await ask(url, assets);
    assert.equal(response.status, status, url);
    assert.equal(response.headers.get('location'), location);
    assert.equal(response.headers.get('content-type'), 'text/plain;charset=UTF-8');
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.equal(response.headers.get('cache-control'), 'public, max-age=3600');
    assert.equal(await response.text(), `Redirecting to ${location}`);

    const head = await ask(url, assets, { method: 'HEAD' });
    assert.equal(head.status, status);
    assert.equal(head.headers.get('location'), location);
    assert.equal(await head.text(), '');
  }
});

test('without Minekube Games its addresses lead to another page on every host, and nobody remembers it', async () => {
  const assets = site('/', '/llms.txt', '/connect/', '/connect/tunnels', '/connect/tunnels.md', '/cloud/', '/cloud.md', '/cloud/clusters/kubernetes', '/products', '/games/', '/games/overview', '/cli/');
  for (const OLD_HOSTS of ['serve', 'try', 'redirect']) {
    const connect = OLD_HOSTS === 'serve' ? '' : 'https://minekube.com';
    for (const [url, location] of [
      ['https://minekube.com/games/', '/'],
      ['https://minekube.com/games', '/'],
      ['https://minekube.com/games/any/old-page?a=1', '/?a=1'],
      ['https://minekube.com/games/overview.html', '/'],
      ['https://minekube.com/games/overview.md', '/llms.txt'],
      ['https://minekube.com/games/devtools', '/'],
      ['https://minekube.com/games/reference/cli', '/'],
      ['https://minekube.com/cli/', '/'],
      ['https://minekube.com/overview', '/products'],
      ['https://minekube.com/networks/get-started', '/connect/'],
      ['https://minekube.com/networks.md', '/connect/'],
      ['https://minekube.com/relays/self-host.md', '/connect/tunnels.md'],
      ['https://minekube.com/cloud/hosts/cloud-games', '/cloud/'],
      ['https://minekube.com/cloud/limits.md', '/cloud.md'],
      ['https://www.minekube.com/games/', 'https://minekube.com/'],
      ['https://minekube.dev/games/overview.md', 'https://minekube.com/llms.txt'],
      ['https://connect.minekube.com/guide/networks/labels', `${connect}/connect/`],
      ['https://connect.minekube.com/games/write/game-structure', `${connect}/`],
    ]) {
      const response = await ask(url, assets, { OLD_HOSTS });
      assert.equal(response.status, 302, url);
      assert.equal(response.headers.get('location'), location, url);
      assert.equal(response.headers.get('cache-control'), 'no-store', url);
    }
    // an old address of the hosting guides still leads to its guide
    const hosting = await ask('https://minekube.com/games/kubernetes', assets, { OLD_HOSTS });
    assert.equal(hosting.status, 302);
    assert.equal(hosting.headers.get('location'), '/cloud/clusters/kubernetes');
  }
  for (const [url, status, location] of [
    ['https://minekube.com/games/', 200, null],
    ['https://minekube.com/games/overview', 200, null],
    ['https://minekube.com/games/kubernetes', 301, '/cloud/clusters/kubernetes'],
    ['https://minekube.com/games/no-such-page', 404, null],
  ]) {
    const response = await ask(url, assets, { MINEKUBE_GAMES: 'on' });
    assert.equal(response.status, status, url);
    assert.equal(response.headers.get('location'), location, url);
  }
});

test('Markdown has the text for the position of the switch', () => {
  const source = ['---', '# games: on', 'title: A', '# games: off', '# title: B', '# games: end', '---', '| a |', '<!-- games: on -->', '| b |', '<!-- games: end -->', '{/* games: off */}', 'c', '{/* games: end */}', 'd'].join('\n');
  assert.equal(forGames(source, true), '---\ntitle: A\n---\n| a |\n| b |\nd');
  assert.equal(forGames(source, false), '---\ntitle: B\n---\n| a |\nc\nd');
  assert.throws(() => forGames('<!-- games: on -->\na\n<!-- games: end -->\n<!-- games: off -->\nb'), /no "games: end"/);
});

test('the old hosts answer with the file itself where programs read', async () => {
  const assets = site('/feed.rss', '/connect/quick-start.md', '/llms.txt', '/plans');
  for (const [path, file] of [
    ['/feed.rss', '/feed.rss'],
    ['/guide/quick-start.md', '/connect/quick-start.md'],
    ['/.well-known/llms.txt', '/llms.txt'],
  ]) {
    const response = await ask(`https://connect.minekube.com${path}`, assets);
    assert.equal(response.status, 200, path);
    assert.equal(await response.text(), file);
  }
  const markdown = await ask('https://connect.minekube.com/guide/quick-start.md', assets);
  assert.equal(markdown.headers.get('link'), '<https://minekube.com/connect/quick-start>; rel="canonical"');
  // a page without Markdown
  const plans = await ask('https://connect.minekube.com/plans.md', assets);
  assert.equal(plans.headers.get('location'), 'https://minekube.com/plans');
});

test('until minekube.com is switched, connect.minekube.com serves every page and never sends anybody there', async () => {
  const assets = site('/connect/', '/connect/quick-start', '/blog/', '/plans', '/cloud/');
  for (const [path, status, location] of [
    ['/', 302, '/connect/'],
    ['/games/', 302, '/cloud/'],
    ['/guide/quick-start', 302, '/connect/quick-start'],
    ['/connect/quick-start', 200, null],
    ['/blog/', 200, null],
    ['/blog', 302, '/blog/'],
    ['/plans', 200, null],
  ]) {
    for (const OLD_HOSTS of ['serve', undefined]) {
      const response = OLD_HOSTS
        ? await ask(`https://connect.minekube.com${path}`, assets, { OLD_HOSTS })
        : await worker.fetch(new Request(`https://connect.minekube.com${path}`, { redirect: 'manual' }), { ASSETS: assets });
      assert.equal(response.status, status, path);
      assert.equal(response.headers.get('location'), location);
      // nobody may remember it: the merge can still be taken back, and the site before has no /connect/
      if (location) assert.equal(response.headers.get('cache-control'), 'no-store', path);
    }
  }
  // the other names have always sent everybody to minekube.com
  const www = await ask('https://www.minekube.com/plans', assets, { OLD_HOSTS: 'serve' });
  assert.equal(www.status, 302);
  assert.equal(www.headers.get('location'), 'https://minekube.com/plans');
  assert.equal(www.headers.get('cache-control'), 'no-store');
});

test('while the move is tried, every redirect goes where it will go, and nobody remembers it', async () => {
  const assets = site('/connect/', '/connect/quick-start', '/gate/');
  for (const [url, location] of [
    ['https://connect.minekube.com/', 'https://minekube.com/connect/'],
    ['https://connect.minekube.com/gate/', 'https://minekube.com/gate/'],
    ['https://connect.minekube.com/guide/quick-start?a=1', 'https://minekube.com/connect/quick-start?a=1'],
    ['https://minekube.com/guide/quick-start', '/connect/quick-start'],
    ['https://minekube.com/gate', '/gate/'],
  ]) {
    const response = await ask(url, assets, { OLD_HOSTS: 'try' });
    assert.equal(response.status, 302, url);
    assert.equal(response.headers.get('location'), location);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('each host goes on naming the items of a feed as it did', async () => {
  const feed = '<atom:link href="https://minekube.com/feed.rss" rel="self"/><link>https://minekube.com/blog/a</link><guid isPermaLink="true">https://minekube.com/blog/a</guid>';
  const assets = { fetch: async () => new Response(feed, { headers: { 'content-type': 'application/rss+xml', 'content-length': String(feed.length) } }) };
  for (const OLD_HOSTS of ['serve', 'try', 'redirect']) {
    assert.equal(await (await ask('https://minekube.com/feed.rss', assets, { OLD_HOSTS })).text(), feed);
    const connect = await ask('https://connect.minekube.com/feed.rss', assets, { OLD_HOSTS });
    assert.equal(connect.status, 200);
    assert.equal(connect.headers.get('content-length'), null);
    assert.equal(
      await connect.text(),
      '<atom:link href="https://connect.minekube.com/feed.rss" rel="self"/><link>https://minekube.com/blog/a</link><guid isPermaLink="false">https://connect.minekube.com/blog/a</guid>'
    );
  }
  const unchanged = await ask('https://connect.minekube.com/feed.rss', { fetch: async () => new Response(null, { status: 304 }) });
  assert.equal(unchanged.status, 304);
});

test('an unknown page under /guide/ leads to the overview of Connect, but for connect.minekube.com', async () => {
  const assets = site('/connect/overview', '/404');
  for (const host of ['minekube.com', 'www.minekube.com', 'minekube.dev', 'www.minekube.dev'])
    for (const path of ['/guide/nothing', '/guide/nothing/deeper', '/guide/nothing.html', '/guide/nothing.md']) {
      const response = await ask(`https://${host}${path}?a=1`, assets);
      assert.equal(response.status, 301, host + path);
      assert.equal(response.headers.get('location'), `${host === 'minekube.com' ? '' : 'https://minekube.com'}/connect/overview?a=1`);
    }
  assert.equal((await ask('https://minekube.com/guide/nothing.png', assets)).status, 404);
});

test('an unknown address is a 404 and redirects nowhere', async () => {
  for (const url of ['https://connect.minekube.com/guide/nothing', 'https://minekube.com/browserx', 'https://minekube.com/browser-foo', 'https://minekube.com/nothing.html', 'https://minekube.com/nothing.md']) {
    const response = await ask(url, site('/404'));
    assert.equal(response.status, 404, url);
    assert.equal(response.headers.get('location'), null);
  }
});

test('redirects never point off-site', async () => {
  for (const url of ['https://minekube.com//example.com/x.html', 'https://minekube.com///example.com/x.html', 'https://minekube.com//example.com/index.html', 'https://minekube.com//example.com', 'https://minekube.com//example.com/']) {
    const response = await ask(url, site('/example.com/x', '/example.com/'));
    const location = response.headers.get('location');
    assert.equal(response.status, 301, url);
    assert.ok(location.startsWith('/') && !location.startsWith('//'), `${url} redirected to ${location}`);
  }
});

test('the Worker normalizes HTML and Markdown below clean-URL trees', async () => {
  const assets = {
    fetch(request) {
      const pathname = new URL(request.url).pathname;
      if (pathname.endsWith('.md')) {
        return new Response('# Bedrock', {
          headers: {
            'content-type':
              'text/markdown; charset=utf-8, text/html; charset=utf-8',
          },
        });
      }

      return new Response('<!doctype html>', {
        headers: { 'content-type': 'text/html' },
      });
    },
  };

  for (const [path, type] of [
    ['/connect/bedrock', 'text/html; charset=utf-8'],
    ['/changelog/', 'text/html; charset=utf-8'],
    ['/connect/bedrock.md', 'text/markdown; charset=utf-8'],
  ]) {
    const response = await worker.fetch(
      new Request(`https://minekube.com${path}`),
      { ASSETS: assets }
    );

    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), type);
  }
});

test('the Worker serves the branded 404 with the Pages cache contract', async () => {
  const requests = [];
  const assets = {
    fetch(request) {
      const pathname = new URL(request.url).pathname;
      requests.push(pathname);

      if (pathname === '/404') {
        return new Response('<!doctype html><h1>Page not found</h1>', {
          headers: { 'content-type': 'text/html; charset=utf-8' },
        });
      }

      return new Response('generic asset miss', { status: 404 });
    },
  };
  const response = await worker.fetch(
    new Request('https://minekube.com/missing-page'),
    { ASSETS: assets }
  );

  assert.deepEqual(requests, ['/missing-page', '/404']);
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
  assert.equal(
    await response.text(),
    '<!doctype html><h1>Page not found</h1>'
  );
});

test('the branded 404 fetch ignores conditional and range request headers', async () => {
  const brandedBody = '<!doctype html><h1>Page not found</h1>';
  const requests = [];
  const assets = {
    fetch(request) {
      requests.push(request);
      if (new URL(request.url).pathname !== '/404') {
        return new Response('generic asset miss', { status: 404 });
      }

      if (request.headers.has('range')) {
        return new Response(brandedBody.slice(0, 12), {
          status: 206,
          headers: {
            'content-length': '12',
            'content-range': 'bytes 0-11/39',
          },
        });
      }

      if (request.headers.has('if-none-match')) {
        return new Response(null, { status: 304 });
      }

      return new Response(brandedBody, {
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    },
  };

  const response = await worker.fetch(
    new Request('https://minekube.com/missing-page', {
      headers: {
        'if-modified-since': 'Wed, 21 Oct 2015 07:28:00 GMT',
        'if-none-match': '"cached-404"',
        range: 'bytes=0-11',
      },
    }),
    { ASSETS: assets }
  );

  assert.equal(response.status, 404);
  assert.equal(await response.text(), brandedBody);
  assert.equal(requests[1].method, 'GET');
  assert.equal(requests[1].headers.get('if-modified-since'), null);
  assert.equal(requests[1].headers.get('if-none-match'), null);
  assert.equal(requests[1].headers.get('range'), null);
});

test('the Worker proxies Bedrock .well-known metadata to the watch', async () => {
  const upstreamBody = JSON.stringify({
    issuer: 'minekube-connect',
    trust_domain: 'urn:minekube:connect:production',
    keys: [{ kid: 'v2-2026-08' }],
  });
  const assets = {
    fetch() {
      throw new Error('well-known requests must not reach the asset binding');
    },
  };
  const originalFetch = globalThis.fetch;
  let called;
  globalThis.fetch = async (request) => {
    called = { url: request.url, method: request.method };
    return new Response(upstreamBody, {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'public, max-age=300',
      },
    });
  };

  try {
    const response = await worker.fetch(
      new Request(
        'https://connect.minekube.com/.well-known/minekube-connect/bedrock-principal-v2.json'
      ),
      { ASSETS: assets }
    );

    assert.equal(
      called.url,
      'https://watch-connect.minekube.net/.well-known/minekube-connect/bedrock-principal-v2.json'
    );
    assert.equal(called.method, 'GET');
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
    assert.equal(await response.text(), upstreamBody);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('the Worker passes through watch 404s for Bedrock .well-known metadata unchanged', async () => {
  const assets = {
    fetch() {
      throw new Error('well-known requests must not reach the asset binding');
    },
  };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('not found', { status: 404 });

  try {
    const response = await worker.fetch(
      new Request(
        'https://connect.minekube.com/.well-known/minekube-connect/bedrock-principal-v2.json'
      ),
      { ASSETS: assets }
    );

    assert.equal(response.status, 404);
    assert.equal(response.headers.get('access-control-allow-origin'), '*');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('the branded 404 response uses a fixed-length body for GET and HEAD', async () => {
  const brandedBody = '<!doctype html><h1>Page not found</h1>';
  const contentLength = new TextEncoder().encode(brandedBody).byteLength;
  const fixedLengths = [];
  const previousFixedLengthStream = globalThis.FixedLengthStream;

  globalThis.FixedLengthStream = class extends TransformStream {
    constructor(length) {
      super();
      fixedLengths.push(length);
    }
  };

  try {
    const assets = {
      fetch(request) {
        if (new URL(request.url).pathname !== '/404') {
          return new Response('generic asset miss', { status: 404 });
        }

        return new Response(brandedBody, {
          headers: {
            'content-length': String(contentLength),
            'content-type': 'text/html; charset=utf-8',
          },
        });
      },
    };

    const response = await worker.fetch(
      new Request('https://minekube.com/missing-page'),
      { ASSETS: assets }
    );
    const head = await worker.fetch(
      new Request('https://minekube.com/missing-page', {
        method: 'HEAD',
      }),
      { ASSETS: assets }
    );

    assert.deepEqual(fixedLengths, [contentLength, contentLength]);
    assert.equal(response.headers.get('content-length'), String(contentLength));
    assert.equal(head.headers.get('content-length'), String(contentLength));
    assert.equal(await response.text(), brandedBody);
  } finally {
    if (previousFixedLengthStream === undefined) {
      delete globalThis.FixedLengthStream;
    } else {
      globalThis.FixedLengthStream = previousFixedLengthStream;
    }
  }
});
