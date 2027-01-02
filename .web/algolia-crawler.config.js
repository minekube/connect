// Applied in the Algolia Crawler dashboard (crawler for index connect-minekube); keep in sync with the dashboard.
//
// This file is not executed by the build. It is the source of the crawler configuration that
// DocSearch search on the site reads (src/components/Search.astro). Schedule, rate limit and
// index settings are the dashboard's; the record extractor follows the DocSearch Astro Starlight
// template (https://docsearch.algolia.com/docs/templates/) with Starlight's content selectors.

// Minekube Games, as its switch in the repository has it (MINEKUBE_GAMES, games-switch.mjs). While it is off its pages
// redirect elsewhere, and this leaves them out of the search too. Set it to true together with the switch.
const games = false
const gamesPages = ['games', 'clients', 'deployments', 'cli', 'api', 'philosophy', 'fundamentals', 'networks', 'relays', 'identity', 'accounts', 'cloud/hosts', 'cloud/design', 'cloud/limits', 'cloud/troubleshooting']

new Crawler({
  appId: 'HW90LFDYFK',
  // apiKey: the crawler's own key, set in the dashboard only; never commit it.
  rateLimit: 8,
  maxDepth: 10,
  schedule: 'at 9:05 PM on Monday',
  renderJavaScript: false,
  startUrls: ['https://minekube.com/'],
  sitemaps: ['https://minekube.com/sitemap-index.xml'],
  ignoreCanonicalTo: false,
  discoveryPatterns: ['https://minekube.com/**'],
  exclusionPatterns: [
    // the dated changelog fragments behind /changelog/
    'https://minekube.com/changelog/20*',
    // Markdown twins of the HTML pages, for agents and LLM tools
    'https://minekube.com/**.md',
    ...(games ? [] : gamesPages.flatMap((page) => [`https://minekube.com/${page}`, `https://minekube.com/${page}/**`])),
  ],
  actions: [
    {
      indexName: 'connect-minekube',
      pathsToMatch: ['https://minekube.com/**'],
      recordExtractor: ({$, url, helpers}) => {
        // Sidebar group of the current page; pages outside the sidebar get their section.
        const group = $('details:has(a[aria-current="page"])').find('summary').find('span').first().text().trim()
        // The product is the first segment of the URL, with the name src/directory.ts gives it
        // (scripts/check-crawler-records.mjs checks every page against it). Pages of no product keep their section.
        const products = {
          connect: 'Connect', networks: 'Networks', relays: 'Relays', gate: 'Gate', geyserite: 'Geyserite', vivianite: 'Vivianite',
          games: 'Games', clients: 'Clients', deployments: 'Deployments', cloud: 'Cloud', identity: 'Identity', accounts: 'Accounts',
          fundamentals: 'Fundamentals', api: 'Minekube API', cli: 'CLI',
        }
        const segment = url.pathname.split('/')[1]
        const productName = products[segment]
        const product = productName ? segment : 'minekube'
        const lvl0 =
          group ||
          (url.pathname.startsWith('/blog') ? 'Blog' : url.pathname.startsWith('/changelog') ? 'Changelog' : 'Minekube')

        return helpers.docsearch({
          recordProps: {
            lvl0: {selectors: '', defaultValue: productName ? [productName, group].filter(Boolean).join(' / ') : lvl0},
            lvl1: 'main h1',
            lvl2: '.sl-markdown-content h2',
            lvl3: '.sl-markdown-content h3',
            lvl4: '.sl-markdown-content h4',
            lvl5: '.sl-markdown-content h5',
            lvl6: '.sl-markdown-content h6',
            content: '.sl-markdown-content p, .sl-markdown-content li',
          },
          indexHeadings: true,
          aggregateContent: true,
          recordVersion: 'v3',
        }).map((record) => ({...record, product}))
      },
    },
  ],
  initialIndexSettings: {
    'connect-minekube': {
      // Product facet for a future product-filtered search UI.
      attributesForFaceting: ['type', 'lang', 'filterOnly(product)'],
      attributesToRetrieve: ['hierarchy', 'content', 'anchor', 'url', 'url_without_anchor', 'type'],
      attributesToHighlight: ['hierarchy', 'content'],
      attributesToSnippet: ['content:10'],
      camelCaseAttributes: ['hierarchy', 'content'],
      searchableAttributes: [
        'unordered(hierarchy.lvl0)',
        'unordered(hierarchy.lvl1)',
        'unordered(hierarchy.lvl2)',
        'unordered(hierarchy.lvl3)',
        'unordered(hierarchy.lvl4)',
        'unordered(hierarchy.lvl5)',
        'unordered(hierarchy.lvl6)',
        'content',
      ],
      distinct: true,
      attributeForDistinct: 'url',
      customRanking: ['desc(weight.pageRank)', 'desc(weight.level)', 'asc(weight.position)'],
      ranking: ['words', 'filters', 'typo', 'attribute', 'proximity', 'exact', 'custom'],
      highlightPreTag: '<span class="algolia-docsearch-suggestion--highlight">',
      highlightPostTag: '</span>',
      minWordSizefor1Typo: 3,
      minWordSizefor2Typos: 7,
      allowTyposOnNumericTokens: false,
      minProximity: 1,
      ignorePlurals: true,
      advancedSyntax: true,
      attributeCriteriaComputedByMinProximity: true,
      removeWordsIfNoResults: 'allOptional',
    },
  },
})
