import { normalizePagesResponse } from './worker-response.mjs';

// Every request reaches this Worker first (worker.config.mjs), so it owns every redirect of the site.
export const redirects = new Map([
  [
    '/discord',
    { status: 302, destination: 'https://discord.com/invite/6vMDqWE' },
  ],
  [
    '/discord/',
    { status: 302, destination: 'https://discord.com/invite/6vMDqWE' },
  ],
  ...['/guide/games', '/guide/games/', '/guide/games.html', '/guide/games/index.html'].map((path) => [path, {status: 301, destination: '/games/'}]),
  ['/guide/games.md', {status: 301, destination: '/games.md'}],
  // The Akua hosting guides moved under /games/hosting/ when the Games docs became the TypeScript runtime's.
  ...['network', 'kubernetes', 'packaging', 'share', 'get-players', 'paper-quickstart'].flatMap((page) => [
    ...['', '/', '.html', '/index.html'].map((suffix) => [`/games/${page}${suffix}`, {status: 301, destination: `/games/hosting/${page}`}]),
    [`/games/${page}.md`, {status: 301, destination: `/games/hosting/${page}.md`}],
  ]),
  // Published URLs the build no longer emits.
  ['/.well-known/llms.txt', { status: 301, destination: '/llms.txt' }],
  ['/.well-known/llms-full.txt', { status: 301, destination: '/llms-full.txt' }],
  ['/sitemap.xml', { status: 301, destination: '/sitemap-index.xml' }],
  ['/plans.md', { status: 301, destination: '/plans' }],
  ['/credits', { status: 301, destination: '/blog/minekube-and-akua' }],
  ['/credits.md', { status: 301, destination: '/blog/minekube-and-akua' }],
  ['/guide/changelog', { status: 301, destination: '/changelog/' }],
  ['/guide/changelog/', { status: 301, destination: '/changelog/' }],
  ['/guide/changelog.html', { status: 301, destination: '/changelog/' }],
  // The shared include partials were public pages until they became _-prefixed.
  ...['downloads', 'joining'].flatMap((page) =>
    ['', '/', '.html'].map((suffix) => [
      `/guide/includes/${page}${suffix}`,
      { status: 301, destination: `/guide/${page}` },
    ])
  ),
]);

const createPagesRedirect = (request, redirect, search) => {
  const location = `${redirect.destination}${search}`;
  const body = `Redirecting to ${location}`;
  const headers = new Headers({
    'access-control-allow-origin': '*',
    'content-type': 'text/plain;charset=UTF-8',
    location,
    'referrer-policy': 'strict-origin-when-cross-origin',
    'x-content-type-options': 'nosniff',
  });
  let responseBody = null;

  if (request.method !== 'HEAD') {
    const encodedBody = new TextEncoder().encode(body);
    headers.set('content-length', String(encodedBody.byteLength));
    responseBody = body;

    if (typeof FixedLengthStream !== 'undefined') {
      const { readable, writable } = new FixedLengthStream(
        encodedBody.byteLength
      );
      const writer = writable.getWriter();
      void writer.write(encodedBody);
      void writer.close();
      responseBody = readable;
    }
  }

  return new Response(responseBody, {
    status: redirect.status,
    headers,
  });
};

// The clean URL of a .html path. Leading slashes collapse so "//evil.example/x.html" cannot become a
// protocol-relative off-site Location.
const canonicalPath = (rawPathname) => {
  const pathname = rawPathname.replace(/^\/+/, '/');
  return pathname.endsWith('/index.html')
    ? pathname.slice(0, -'index.html'.length)
    : pathname.slice(0, -'.html'.length);
};

// Interim until minekube/website#116 routes /browser to the directory. Remove then,
// together with its test.
const browserRedirect = { status: 302, destination: '/guide/advertising#browser-hub' };
const isBrowserPath = (pathname) => pathname === '/browser' || pathname.startsWith('/browser/');

// The site moved from connect.minekube.com to minekube.com. A request on the old host gets one redirect to the
// same page on minekube.com: a moved page straight to its new path, a .html path to its clean URL, and the old
// host's home page, the Connect landing, to /connect/. Off-site redirects (Discord) go straight there.
// The Bedrock verifier metadata stays on the old host: the Connect plugin pins it as its metadata origin.
export const legacyHost = 'connect.minekube.com';
export const siteOrigin = 'https://minekube.com';
const legacyHomes = new Set(['/', '/index.html', '/index']);

const legacyRedirect = (pathname) => {
  const own = isBrowserPath(pathname) ? browserRedirect : redirects.get(pathname);
  if (own && !own.destination.startsWith('/')) return own;
  const path = own?.destination
    ?? (legacyHomes.has(pathname) ? '/connect/' : pathname.endsWith('.html') ? canonicalPath(pathname) : pathname.replace(/^\/+/, '/'));
  return { status: own?.status ?? 301, destination: siteOrigin + path };
};

const createPagesCanonicalRedirect = (request, rawPathname, search) => {
  const destination = canonicalPath(rawPathname);
  const headers = new Headers({
    'access-control-allow-origin': '*',
    location: `${destination}${search}`,
    'referrer-policy': 'strict-origin-when-cross-origin',
  });

  if (request.method !== 'HEAD') {
    headers.set('content-length', '0');
  }

  return new Response(null, {
    status: 308,
    headers,
  });
};

const createFixedLengthBody = (response) => {
  const body = response.body;
  const contentLength = response.headers.get('content-length');

  if (
    body === null ||
    contentLength === null ||
    !/^\d+$/.test(contentLength) ||
    !Number.isSafeInteger(Number(contentLength)) ||
    typeof FixedLengthStream === 'undefined'
  ) {
    return body;
  }

  const { readable, writable } = new FixedLengthStream(Number(contentLength));
  void body.pipeTo(writable);
  return readable;
};

const normalizeMarkdownResponse = (response, url) => {
  const normalized = normalizePagesResponse(response);
  const headers = new Headers(normalized.headers);
  headers.set('content-type', 'text/markdown; charset=utf-8');
  // The HTML page is the canonical copy, so the Markdown twin is not indexed as a duplicate.
  if (url) {
    const page = url.pathname.replace(/\.md$/, '');
    headers.set('link', `<${url.origin}${page}>; rel="canonical"`);
  }

  return new Response(normalized.body, {
    status: normalized.status,
    statusText: normalized.statusText,
    headers,
  });
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === legacyHost && !url.pathname.startsWith('/.well-known/minekube-connect/')) {
      const redirect = legacyRedirect(url.pathname);
      // a destination with its own #fragment keeps it last; the query would land inside the fragment
      return createPagesRedirect(request, redirect, redirect.destination.includes('#') ? '' : url.search);
    }

    if (isBrowserPath(url.pathname)) {
      return createPagesRedirect(request, browserRedirect, '');
    }

    const redirect = redirects.get(url.pathname);

    if (redirect) {
      return createPagesRedirect(request, redirect, url.search);
    }

    // Public Bedrock verifier metadata is proxied to the Connect watch so the
    // connect-java plugin's pinned metadata-origin (connect.minekube.com) can
    // resolve both v1 identity keys and the v2 Bedrock principal key. The
    // watch serves the canonical responses with Cache-Control/ETag; pass the
    // origin response through untouched (including 404s when signing is not
    // configured) so plugin capability checks see the same reality as direct
    // watch access.
    if (url.pathname.startsWith('/.well-known/minekube-connect/')) {
      const upstream = 'https://watch-connect.minekube.net' + url.pathname + url.search;
      const upstreamRequest = new Request(upstream, {
        method: request.method,
        headers: request.headers,
      });
      const upstreamResponse = await fetch(upstreamRequest);
      const headers = new Headers(upstreamResponse.headers);
      headers.set('access-control-allow-origin', '*');
      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers,
      });
    }

    if (url.pathname.endsWith('.html')) {
      return createPagesCanonicalRedirect(request, url.pathname, url.search);
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) {
      if (url.pathname.endsWith('.md')) {
        return normalizeMarkdownResponse(response, url);
      }

      return normalizePagesResponse(response);
    }

    const notFoundRequest = new Request(new URL('/404', request.url), {
      method: 'GET',
    });
    const notFoundPage = await env.ASSETS.fetch(notFoundRequest);

    return normalizePagesResponse(
      new Response(createFixedLengthBody(notFoundPage), {
        status: 404,
        headers: notFoundPage.headers,
      })
    );
  },
};
