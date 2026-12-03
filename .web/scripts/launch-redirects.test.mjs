import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import worker from "../worker.mjs";

const origin = "https://connect.minekube.com";
const text = await readFile(new URL("../public/_redirects", import.meta.url), "utf8");

function parseRules() {
  const rules = new Map();
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const fields = line.split(/\s+/);
    assert.equal(fields.length, 3, line);
    const [source, target, status] = fields;
    assert.match(source, /^\/(?!\/)/, line);
    assert.equal(new URL(source, origin).pathname, source, line);
    assert.match(target, /^(?:\/(?!\/)|https?:\/\/)/, line);
    const url = new URL(target, origin);
    if (target.startsWith("/")) assert.equal(url.origin, origin, line);
    assert.match(status, /^(301|302|307|308)$/, line);
    assert.ok(!rules.has(source), `duplicate redirect: ${source}`);
    rules.set(source, { target, status: Number(status) });
  }
  return rules;
}

test("internal redirects reach a source route in one hop", async () => {
  const rules = parseRules();
  // @astrojs/sitemap generates the index; it has no corresponding source page.
  const routes = new Set(["/sitemap-index.xml"]);
  const docs = await readdir(new URL("../src/content/docs/", import.meta.url), { recursive: true });
  for (const file of docs.filter((file) => /\.mdx?$/.test(file))) {
    routes.add(("/" + file).replace(/\.mdx?$/, "").replace(/\/index$/, "/"));
  }
  const pages = await readdir(new URL("../src/pages/", import.meta.url), { recursive: true });
  for (const file of pages.filter((file) => /\.(ts|astro)$/.test(file) && !file.includes("["))) {
    routes.add(("/" + file).replace(/\.(ts|astro)$/, "").replace(/\/index$/, "/"));
  }
  for (const [source, { target }] of rules) {
    const url = new URL(target, origin);
    if (url.origin !== origin) continue;
    assert.ok(!rules.has(url.pathname), `redirect chain or loop: ${source} -> ${target}`);
    assert.ok(routes.has(url.pathname), `missing target: ${source} -> ${target}`);
  }
});

test("launch paths preserve status and Location in Static Assets and the Worker", async (t) => {
  t.mock.method(globalThis, "fetch", () => assert.fail("unexpected network fetch"));
  const rules = parseRules();
  const assets = {
    fetch(request) {
      const rule = rules.get(new URL(request.url).pathname);
      return rule
        ? new Response(null, { status: rule.status, headers: { location: rule.target } })
        : new Response(null, { status: 404 });
    },
  };
  const invite = "https://discord.com/invite/6vMDqWE";
  for (const [path, status, location] of [
    ["/discord", 302, invite],
    ["/discord/", 302, invite],
    ["/guide/changelog", 301, "/changelog/"],
    ["/guide/changelog/", 301, "/changelog/"],
    ["/guide/changelog.html", 301, "/changelog/"],
    ["/.well-known/llms.txt", 301, "/llms.txt"],
    ["/.well-known/llms-full.txt", 301, "/llms-full.txt"],
    ["/sitemap.xml", 301, "/sitemap-index.xml"],
    ["/plans.md", 301, "/plans"],
    ["/credits", 301, "/blog/"],
    ["/credits.md", 301, "/blog/"],
    ["/unknown-launch-path", 404, null],
  ]) {
    const request = new Request(new URL(path, origin));
    for (const response of [
      assets.fetch(request),
      await worker.fetch(request, { ASSETS: assets }),
    ]) {
      assert.equal(response.status, status, path);
      assert.equal(response.headers.get("location"), location, path);
    }
  }
});
