import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { parseFrontmatter } from "@astrojs/markdown-remark";
import { XMLParser } from "fast-xml-parser";
import { slug as githubSlug } from "github-slugger";
import { parse } from "parse5";

const root = resolve(import.meta.dirname, "..");
const dist = process.env.DOCS_DIST || join(root, "dist");
const content = process.env.DOCS_CONTENT || join(root, "src/content");
const redirectFile = process.env.DOCS_REDIRECTS || join(root, "public/_redirects");
const origin = "https://connect.minekube.com";
const read = (file) => readFileSync(file, "utf8");
const errors = new Set();
const fail = (source, target, reason) => errors.add(`${source} -> ${target}: ${reason}`);

function files(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => "/" + relative(dir, join(entry.parentPath, entry.name)));
}

const assets = new Set(
  files(resolve(dist)).filter(
    (path) =>
      !path.startsWith("/worker/") &&
      !["/_redirects", "/_headers", "/.assetsignore", "/wrangler.json", "/.dev.vars"].includes(
        path,
      ),
  ),
);
const redirects = new Map(
  read(redirectFile)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/).slice(0, 2)),
);

// worker.mjs strips .html; Static Assets uses the default auto-trailing-slash policy.
function asset(path) {
  path = path.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  if (assets.has(path)) return path;
  if (path.endsWith("/index")) path = path.slice(0, -5);
  const clean = path.replace(/\/$/, "");
  const flat = `${clean}.html`;
  const index = `${clean}/index.html`;
  return (path.endsWith("/") ? [index, flat] : [flat, index]).find((file) => assets.has(file));
}

const pages = new Map();
for (const file of assets) {
  if (!file.endsWith(".html")) continue;
  const ids = new Set();
  const links = new Set();
  const url = new URL(file.replace(/\/index\.html$/, "/").replace(/\.html$/, ""), origin);
  let base;
  function visit(node) {
    for (const { name, value } of node.attrs || []) {
      if (name === "id") ids.add(value);
      if (name === "href" || name === "src") links.add(value);
      if (node.tagName === "base" && name === "href") base ??= new URL(value, url);
    }
    node.childNodes?.forEach(visit);
    if (node.content) visit(node.content);
  }
  visit(parse(read(join(dist, file))));
  pages.set(file, { ids, links, base: base || url });
}

function checkLink(source, target, base, requirePage = false) {
  let url = new URL(target, base);
  const seen = new Set();
  while (url.origin === origin) {
    const path = decodeURIComponent(url.pathname);
    if (!redirects.has(path)) {
      const file = asset(path);
      if (!file || (requirePage && !pages.has(file))) fail(source, target, `missing ${path}`);
      else if (
        url.hash &&
        pages.has(file) &&
        !pages.get(file).ids.has(decodeURIComponent(url.hash.slice(1)))
      )
        fail(source, target, `missing anchor in ${file}`);
      return;
    }
    if (seen.has(path)) {
      fail(source, target, `redirect loop at ${path}`);
      return;
    }
    seen.add(path);
    const next = new URL(redirects.get(path), url);
    if (!next.hash) next.hash = url.hash;
    url = next;
  }
}

for (const [file, { links, base }] of pages) {
  for (const target of links) {
    try {
      checkLink(file, target, base);
    } catch (error) {
      fail(file, target, error.message);
    }
  }
}
for (const path of read(join(import.meta.dirname, "fixtures/vitepress-paths.txt"))
  .trim()
  .split(/\r?\n/))
  checkLink("vitepress-paths.txt", path, origin, true);
for (const path of redirects.keys()) checkLink("_redirects", path, origin);

function pageId(path) {
  return path
    .replace(/\/index\.html$/, "/")
    .replace(/\.(md|html)$/, "")
    .replace(/\/$/, "");
}

const drafts = new Map();
const markdown = /\.(?:mdx?|markdown|mdown|mkdn|mkd|mdwn)$/;
for (const path of files(resolve(content)).filter((file) => markdown.test(file))) {
  const { frontmatter } = parseFrontmatter(read(join(content, path)));
  if (frontmatter.draft !== true) continue;
  const slug =
    frontmatter.slug ??
    path
      .replace(/^\/[^/]+\//, "")
      .replace(markdown, "")
      .split("/")
      .map((segment) => githubSlug(segment))
      .join("/")
      .replace(/(^|\/)index$/, "");
  drafts.set(pageId("/" + slug.replace(/^\/+/, "")), `src/content${path}`);
}

function checkDraft(source, path) {
  const draft = drafts.get(pageId(path));
  if (draft) fail(source, path, `publishes draft ${draft}`);
}
for (const path of assets) if (/\.(html|md)$/.test(path)) checkDraft("dist", path);

const xml = new XMLParser({ isArray: (name) => name === "url" || name === "sitemap" });
const index = "/sitemap-index.xml";
function locations(file, entries, visit) {
  if (!entries?.length) throw new Error(`${file}: empty or missing sitemap entries`);
  for (const { loc } of entries) {
    const url = URL.parse(loc);
    const path = url && decodeURIComponent(url.pathname);
    const found = url?.origin === origin && asset(path);
    if (found) visit(found, path);
    else fail(file, loc, "missing local sitemap target");
  }
}
function checkSitemap(file) {
  const { urlset } = xml.parse(read(join(dist, file)));
  locations(file, urlset?.url, (_, path) => checkDraft(file, path));
}
if (assets.has(index)) {
  const { sitemapindex } = xml.parse(read(join(dist, index)));
  locations(index, sitemapindex?.sitemap, checkSitemap);
} else checkSitemap("/sitemap-0.xml");

for (const file of ["/llms.txt", "/llms-full.txt"]) {
  for (const [target] of read(join(dist, file)).matchAll(
    /https?:\/\/[^\s)<>`]+|(?<=\]\()\/[^\s)]+/g,
  )) {
    const url = URL.parse(target, origin);
    if (url?.origin === origin) checkDraft(file, decodeURIComponent(url.pathname));
  }
}

if (errors.size) {
  console.error([...errors].join("\n"));
  process.exitCode = 1;
} else console.log(`Link integrity passed for ${pages.size} HTML pages.`);
