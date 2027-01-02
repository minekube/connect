import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { fromHtml } from "hast-util-from-html";
import { select, selectAll } from "hast-util-select";
import { toString } from "hast-util-to-string";
import { gamesPages } from "../games-switch.mjs";
import { games as gamesOn } from "./built-site.mjs";

// the directory of products follows the position of the build, whatever the shell says
process.env.MINEKUBE_GAMES = gamesOn ? "on" : "off";
const { productOf } = await import("../src/directory.ts");

// The file has the position by hand, as the dashboard needs it. Both are checked, each with its build.
const source = await Bun.file(new URL("../algolia-crawler.config.js", import.meta.url)).text();
const position = /^const games = (true|false)$/m;
assert.match(source, position);
const config = runInNewContext(
  source.replace(position, `const games = ${gamesOn}`),
  {
    Crawler: function (options) {
      return options;
    },
  },
);
const [action] = config.actions;
assert(
  config.initialIndexSettings[action.indexName].attributesForFaceting.includes(
    "filterOnly(product)",
  ),
);

const dist = new URL("../dist/", import.meta.url);
const text = (node) => (node ? toString(node) : "");
const typesByPath = new Map();
const knownGroups = new Map([
  ...(gamesOn ? [["/games/quick-start", "Games / Get started"]] : []),
  ["/cloud/clusters/network", "Cloud / Clusters"],
  ["/gate/lite", "Gate / Features"],
  ["/geyserite/plugin", "Geyserite / Get started"],
  ["/vivianite/standalone", "Vivianite / Get started"],
  ["/connect/quick-start", "Connect / Get started"],
  ["/blog/", "Blog"],
  ["/changelog/", "Changelog"],
]);
// Without Minekube Games the crawler leaves out its pages, which the index may still have.
for (const page of Object.keys(gamesPages)) for (const url of [page, `${page}/`, `${page}/x`]) {
  const excluded = config.exclusionPatterns.some((pattern) => new Bun.Glob(pattern).match("https://minekube.com" + url));
  assert.equal(excluded, !gamesOn, `${url} is ${excluded ? "" : "not "}excluded`);
}
let games = 0;
for await (const file of new Bun.Glob("**/*.html").scan(dist.pathname)) {
  const path = "/" + file.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "");
  const url = new URL(path, config.startUrls[0]);
  if (config.exclusionPatterns.some((pattern) => new Bun.Glob(pattern).match(url.href))) continue;
  const tree = fromHtml(await Bun.file(new URL(file, dist)).text());
  const main = select("main", tree);
  assert(main, `${path}: missing main`);
  // An overview card outside the article must never become a heading or content hit.
  main.children.push(
    ...fromHtml("<aside><h2>Overview card</h2><p>Card summary</p></aside>", { fragment: true })
      .children,
  );
  const productName = productOf(path)?.name;
  const expectedProduct = productOf(path)?.id ?? "minekube";
  const title = select("main h1", tree);
  const group = select('details:has(a[aria-current="page"]) summary span', tree);
  const label = group && toString(group).trim();
  const section = path.startsWith("/blog")
    ? "Blog"
    : path.startsWith("/changelog")
      ? "Changelog"
      : "Minekube";
  const expectedGroup =
    productName
      ? [productName, label].filter(Boolean).join(" / ")
      : label || section;

  // Cheerio's $(selector).find(child)...first().text(), as the record extractor uses it.
  const selection = (selector) => ({
    find: (child) => selection(`${selector} ${child}`),
    first: () => ({ text: () => text(select(selector, tree)) }),
  });

  // Model selection and record enrichment only; ranking and aggregation belong to Algolia.
  const records = action.recordExtractor({
    url,
    $: selection,
    helpers: {
      docsearch({ recordProps, indexHeadings }) {
        assert(indexHeadings, path);
        // An XPath lang selector fails every page in the crawler; helpers.docsearch sets lang itself (#197).
        assert(!Object.hasOwn(recordProps, "lang"), `${path}: unexpected lang selector`);
        const heading = select(recordProps.lvl1, tree);
        assert.equal(heading, title, path);
        const hierarchy = { lvl0: recordProps.lvl0.defaultValue, lvl1: text(heading).trim() };
        const hits = heading ? [{ hierarchy, type: "lvl1" }] : [];
        for (const [type, tag] of Object.entries({
          lvl2: "h2",
          lvl3: "h3",
          lvl4: "h4",
          lvl5: "h5",
          lvl6: "h6",
          content: "p,li",
        })) {
          const matches = selectAll(recordProps[type], tree);
          const expected = selectAll(".sl-markdown-content", tree).flatMap((article) =>
            selectAll(tag, article),
          );
          assert.deepEqual(new Set(matches), new Set(expected), `${path}: ${type}`);
          hits.push(...matches.map((node) => ({ hierarchy, type, text: toString(node) })));
        }
        return hits;
      },
    },
  });
  if (expectedProduct === "games") {
    games++;
    assert(records.length && text(title).trim(), `${path}: missing Games title or records`);
  }
  for (const record of records) {
    assert.equal(record.product, expectedProduct, path);
    assert.equal(record.hierarchy.lvl0, knownGroups.get(path) ?? expectedGroup, path);
    if (path === "/connect/quick-start") assert.equal(record.hierarchy.lvl1, "Quick start", path);
    if (expectedProduct === "games") assert(record.hierarchy.lvl1, path);
  }
  if (records.length) typesByPath.set(path, new Set(records.map((record) => record.type)));
}
assert.equal(games > 0, gamesOn);
for (const path of knownGroups.keys()) {
  const types = typesByPath.get(path);
  assert(types?.has("lvl2"), `${path}: missing lvl2 record`);
  assert(types.has("content"), `${path}: missing content record`);
}
console.log(`Checked ${games} Games pages; ${typesByPath.size} pages produced crawler records.`);
