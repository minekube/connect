import { movedPath, oldHosts, siteOrigin } from './moved.mjs';
import { normalizePagesResponse } from './worker-response.mjs';

const discord = 'https://discord.com/invite/6vMDqWE';

// A redirect keeps the query of the request, before the #anchor of its target. Browsers keep it for an hour: without a
// limit they would keep a 301 for good, and a move that is taken back would leave them going round in circles.
const createRedirect = (request, status, destination, search = '') => {
  const [page, hash] = destination.split('#');
  const location = `${page}${search}${hash ? `#${hash}` : ''}`;
  const body = `Redirecting to ${location}`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status,
    headers: {
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=3600',
      'content-type': 'text/plain;charset=UTF-8',
      location,
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-content-type-options': 'nosniff',
    },
  });
};

// Where a path is today, without asking Static Assets: an old address of moved.mjs, or one with .html, which stays a path
// of this site (leading slashes are collapsed, so "//evil.example/x.html" cannot point off-site).
const currentPath = (pathname, host) => {
  const path = pathname.replace(/^\/+/, '/');
  const page =
    path.replace(/(?:\/index)?\.html$|\.md$/, '').replace(/(.)\/+$/, '$1') || '/';
  const moved = oldHosts[host]?.pages[page] ?? movedPath(page);
  if (path.endsWith('.md')) {
    return moved ? `${moved.replace(/\/$/, '')}.md` : path;
  }
  return moved ?? (path.endsWith('.html') ? page : path);
};

/** The address Static Assets has for a path, with the trailing slash where it belongs, or undefined when it has none. */
const findPage = async (path, request, env) => {
  const [pathname, hash] = path.split('#');
  const response = await env.ASSETS.fetch(
    // without "manual" it would follow the redirect, and the slash would be lost
    new Request(new URL(pathname, request.url), { method: 'HEAD', redirect: 'manual' })
  );
  if (response.status === 404) {
    // a page that is no prose, such as the plans, has no Markdown: the page itself is the next best
    return pathname.endsWith('.md')
      ? findPage(pathname.slice(0, -3), request, env)
      : undefined;
  }
  const location = response.headers.get('location');
  const found = location ? new URL(location, request.url).pathname : pathname;
  return hash ? `${found}#${hash}` : found;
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

const normalizeMarkdownResponse = (response, path) => {
  const normalized = normalizePagesResponse(response);
  const headers = new Headers(normalized.headers);
  headers.set('content-type', 'text/markdown; charset=utf-8');
  // The HTML page is the canonical copy, so the Markdown twin is not indexed as a duplicate.
  headers.set(
    'link',
    `<${siteOrigin}${path.replace(/\.md$/, '')}>; rel="canonical"`
  );

  return new Response(normalized.body, {
    status: normalized.status,
    statusText: normalized.statusText,
    headers,
  });
};

const notFound = async (request, env) => {
  const page = await env.ASSETS.fetch(
    new Request(new URL('/404', request.url), { method: 'GET' })
  );

  return normalizePagesResponse(
    new Response(createFixedLengthBody(page), {
      status: 404,
      headers: page.headers,
    })
  );
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Public Bedrock verifier metadata is proxied to the Connect watch so the
    // connect-java plugin's pinned metadata-origin (connect.minekube.com) can
    // resolve both v1 identity keys and the v2 Bedrock principal key. It is
    // answered on every host and never redirected. The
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

    if (/^\/discord\/?$/.test(url.pathname)) {
      return createRedirect(request, 302, discord, url.search);
    }

    // The addresses the site had before. Their pages are on minekube.com now, in one hop: the address of the page today,
    // with its trailing slash. Files (feeds, llms.txt, robots.txt, the Markdown of a page, pictures) are read by
    // programs, so the old addresses go on answering with the file itself.
    const host = Object.hasOwn(oldHosts, url.hostname) ? url.hostname : undefined;
    const path = currentPath(url.pathname, host);
    const isFile = /\.\w+$/.test(path);
    const origin = host && env.OLD_HOSTS !== 'serve' ? siteOrigin : '';
    const redirectTo = async (status) => {
      const page = await findPage(path, request, env);
      return page
        ? createRedirect(request, status, origin + page, url.search)
        : notFound(request, env);
    };
    if (isFile ? path !== url.pathname && !host : origin || path !== url.pathname) {
      // Interim until minekube/website#116 routes /browser to the directory: not a permanent move.
      return redirectTo(/^\/browser(\/|$)/.test(url.pathname) ? 302 : 301);
    }

    const response = await env.ASSETS.fetch(
      path === url.pathname ? request : new Request(new URL(path, url), request)
    );
    if (response.status === 404) {
      return path.endsWith('.md') ? redirectTo(301) : notFound(request, env);
    }
    // Static Assets sends an address with a missing or an extra slash to the right one, for the moment only (307).
    const location = response.headers.get('location');
    if (location) return createRedirect(request, 301, new URL(location, url).pathname, url.search);
    return path.endsWith('.md')
      ? normalizeMarkdownResponse(response, path)
      : normalizePagesResponse(response);
  },
};
