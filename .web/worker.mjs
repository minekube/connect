import { gamesOn, withoutGames } from './games-switch.mjs';
import { movedPath, oldHosts, siteOrigin } from './moved.mjs';
import { handleServers } from './servers/worker.mjs';
import { normalizePagesResponse } from './worker-response.mjs';

const discord = 'https://discord.com/invite/6vMDqWE';

// A redirect keeps the query of the request, before the #anchor of its target. Until the move is accepted (OLD_HOSTS is
// "redirect", see worker.config.mjs) every redirect is a temporary one that nobody keeps, so each step can be taken back
// at once. After that it is permanent, and kept for an hour: without a limit browsers would keep it for good.
const createRedirect = (request, env, status, destination, search = '') => {
  const accepted = env.OLD_HOSTS === 'redirect';
  const [page, hash] = destination.split('#');
  const location = `${page}${search}${hash ? `#${hash}` : ''}`;
  const body = `Redirecting to ${location}`;
  return new Response(request.method === 'HEAD' ? null : body, {
    status: accepted ? status : 302,
    headers: {
      'access-control-allow-origin': '*',
      'cache-control': accepted ? 'public, max-age=3600' : 'no-store',
      'content-type': 'text/plain;charset=UTF-8',
      location,
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-content-type-options': 'nosniff',
    },
  });
};

// Pages that are switched off come back, so nobody keeps the redirect to the page shown instead, in no stage of the move.
// A program that asked for the Markdown of one gets the Markdown of that page; the home page's is the index of the site.
const redirectWithoutGames = async (request, env, origin, instead, search) => {
  const markdown = new URL(request.url).pathname.endsWith('.md') && (await findPage(instead === '/' ? '/llms.txt' : `${instead.replace(/\/$/, '')}.md`, request, env));
  return createRedirect(request, {}, 302, origin + (markdown || instead), search);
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

// The feeds name their items by their address on minekube.com. Readers of the feed on connect.minekube.com know the same
// items by their address there, and would get every one of them again as new.
const feedOfConnect = async (response) => {
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  const feed = (await response.text())
    .replaceAll(`<guid isPermaLink="true">${siteOrigin}/`, '<guid isPermaLink="false">https://connect.minekube.com/')
    .replace(/(<atom:link href=")https:\/\/[^/"]+/, '$1https://connect.minekube.com');
  return new Response(response.status === 200 ? feed : null, { status: response.status, headers });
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
  async fetch(request, env, ctx) {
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
      return createRedirect(request, env, 302, discord, url.search);
    }

    // The addresses the site had before. Their pages are on minekube.com now, in one hop: the address of the page today,
    // with its trailing slash. Files (feeds, llms.txt, robots.txt, the Markdown of a page, pictures) are read by
    // programs, so the old addresses go on answering with the file itself.
    const host = Object.hasOwn(oldHosts, url.hostname) ? url.hostname : undefined;
    const path = currentPath(url.pathname, host);
    const isFile = /\.\w+$/.test(path);
    // connect.minekube.com serves the pages itself until minekube.com is this Worker's: the site there before sends some
    // pages to connect.minekube.com, and the two would send them back and forth
    const serves = host === 'connect.minekube.com' && !['try', 'redirect'].includes(env.OLD_HOSTS);
    const origin = host && !serves ? siteOrigin : '';
    if (!origin && /^\/servers(\/|$)/.test(url.pathname)) {
      const response = await handleServers(request, env, ctx);
      if (response) return normalizePagesResponse(response);
    }
    if (!gamesOn(env.MINEKUBE_GAMES)) {
      const instead = withoutGames(path);
      if (instead) return redirectWithoutGames(request, env, origin, instead, url.search);
    }
    const redirectTo = async (status) => {
      // minekube.com and its other names never had an unknown page under /guide/: it led to the overview of Connect
      const guide = /^\/guide\/(?:[^.]*|.*\.(?:html|md))$/.test(url.pathname) && host !== 'connect.minekube.com';
      const page = (await findPage(path, request, env)) ?? (guide ? '/connect/overview' : undefined);
      return page
        ? createRedirect(request, env, status, origin + page, url.search)
        : notFound(request, env);
    };
    if (isFile ? path !== url.pathname && !host : origin || path !== url.pathname) {
      // Not a permanent move: /browser was announced as an address of its own. Nor is one from an address of Minekube Games
      // while that is off.
      const interim = gamesOn(env.MINEKUBE_GAMES) ? /^\/browser(\/|$)/ : /^\/(browser|(guide\/)?games)(\/|$)/;
      return redirectTo(interim.test(url.pathname) ? 302 : 301);
    }

    const response = await env.ASSETS.fetch(
      path === url.pathname ? request : new Request(new URL(path, url), request)
    );
    if (response.status === 404) {
      return path.endsWith('.md') ? redirectTo(301) : notFound(request, env);
    }
    // Static Assets sends an address with a missing or an extra slash to the right one, for the moment only (307).
    const location = response.headers.get('location');
    if (location) return createRedirect(request, env, 301, new URL(location, url).pathname, url.search);
    if (host === 'connect.minekube.com' && path.endsWith('.rss') && request.method === 'GET') {
      return normalizePagesResponse(await feedOfConnect(response));
    }
    return path.endsWith('.md')
      ? normalizeMarkdownResponse(response, path)
      : normalizePagesResponse(response);
  },
};
