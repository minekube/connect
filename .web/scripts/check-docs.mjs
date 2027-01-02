import {fileURLToPath} from 'node:url'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {resolve} from 'node:path'

const root = new URL('..', import.meta.url)

function readDoc(path) {
  return readFileSync(resolve(fileURLToPath(root), path), 'utf8')
}

function assertIncludes(content, expected, file) {
  if (!content.includes(expected)) {
    throw new Error(`${file} is missing required docs coverage: ${expected}`)
  }
}

function assertAll(file, required) {
  const content = readDoc(file)

  for (const expected of required) {
    assertIncludes(content, expected, file)
  }
}

function assertNotIncludes(content, unexpected, file) {
  if (content.includes(unexpected)) {
    throw new Error(`${file} contains retired guidance: ${unexpected}`)
  }
}

function assertMissing(path) {
  if (existsSync(resolve(fileURLToPath(root), path))) {
    throw new Error(`${path} must be removed because the public Developer API is unavailable`)
  }
}

assertAll('src/content/docs/connect/bedrock.md', [
  'Connect-managed Bedrock',
  'self-hosted Gate direct Bedrock',
  'backend Floodgate API',
  'online-mode',
  'custom domain',
  'Gate Lite',
  'Paper/Velocity/Bungee connector',
  'Do not enable backend Gate `bedrock: true` for Connect-managed Bedrock',
  'use the normal Bedrock port `19132`',
  'It does not mean you need to open UDP `19132`',
  'official Microsoft/Xbox Bedrock authentication',
  'Bedrock Identity Enforcement',
  'You do not need to configure',
  'automatic key',
  'Gate v0.74.28 and earlier',
  'endpoint and organization',
  'Discord support response draft',
  'without owning or linking Java Edition',
  'stable profile derived from the verified Bedrock XUID',
  'Without valid Microsoft/Xbox authentication',
  // The backend identity shape is the support surface for "wrong UUID" and
  // "wrong username prefix" reports: both values are intentional, so the page
  // has to show the concrete forms and the no-action-required stance. The
  // Floodgate contrast is what explains why old UUID-keyed data does not carry
  // over on a first Connect join.
  'What a Bedrock player looks like at your backend',
  '`_<gamertag>`',
  'RFC 4122 version-5',
  'appears as `_icedRyan`',
  'No action is required for either value',
  'Do not rewrite it',
  "Floodgate's `00000000-0000-0000-XUID` key",
  // Opt-in verified identity (#194): how to turn it on and off, and the organization requirement.
  'Verified Bedrock identity (Floodgate UUIDs)',
  'config-generation: 2',
  'an endpoint without an organization gets no verified identity',
  'does not follow a player from a plain Geyser + Floodgate setup',
  // Whitelisting is the question that produced this gap: the list is backend-side,
  // `/whitelist add <name>` cannot resolve a Bedrock gamertag, and the entry that works
  // is the UUID the backend was handed. Keep the manual-entry path, the log line it is
  // read from, and the "a Java link moves the UUID" caveat together.
  'Whitelisting a Bedrock player',
  'neither project ships a player whitelist',
  'resolves the name through',
  '`UUID of player _<gamertag> is <uuid>`',
  '/whitelist reload',
  'The whitelist matches on the UUID',
  'A Java link moves the whitelisted UUID',
  // The dot-prefix rationale: Java's account alphabet is [A-Za-z0-9_], but a
  // proxy-supplied login name is validated by the backend server, and Paper's
  // own check accepts `.` while vanilla's is the narrower alphabet. The page
  // has to keep that distinction or it reintroduces the false "Paper rejects
  // the dot prefix" claim it was corrected for.
  'Connect normalizes the result into `[A-Za-z0-9_]`',
  "backend server's own validation",
  "Paper's check also accepts `.`",
  "vanilla's check is only the `[A-Za-z0-9_]` alphabet",
])

// Neither identifier is wrong or deprecated, and Connect does not offer a
// configurable prefix or a different UUID form. Restoring that framing is a
// contract change, not a docs edit.
assertNotIncludes(
  readDoc('src/content/docs/connect/bedrock.md'),
  'deprecated',
  'src/content/docs/connect/bedrock.md',
)

// The retired rationale claimed a Java-wide rule that Paper itself contradicts.
// Restoring it is a contract change, not a docs edit: the page must explain the
// backend-validated alphabet (Paper accepts `.`, vanilla is narrower).
assertNotIncludes(
  readDoc('src/content/docs/connect/bedrock.md'),
  'Java profile names only accept ASCII letters, digits, and underscores',
  'src/content/docs/connect/bedrock.md',
)

assertAll('src/content/docs/connect/offline-mode.md', [
  'Connect-managed Bedrock identity',
  'official Microsoft/Xbox Bedrock auth',
  'Do not enable either offline-mode option just because a Bedrock player is joining through Connect',
  'cracked.minekube.net',
  'cracked.minekube.com',
  'allowOfflineModePlayers: true',
  'Connect offline mode applies to Java Edition',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/offline-mode.md'),
  '`offline.minekube.net`',
  'src/content/docs/connect/offline-mode.md',
)

assertAll('src/content/docs/connect/joining.md', [
  '## Who Can Join',
  'Stable native Bedrock/XUID-derived profile',
  // The matrix row is the entry point for the Bedrock identity shape, so the
  // link target has to keep pointing at the documented section.
  '[Stable native Bedrock/XUID-derived profile](/connect/bedrock#what-a-bedrock-player-looks-like-at-your-backend)',
  'Bedrock client without valid Microsoft/Xbox authentication',
  'What the Server Owner Configures',
])

assertAll('src/content/docs/connect/includes/_joining.md', [
  '`25565` (normally omitted)',
  '`19132`',
  'cracked.minekube.net',
  'cracked.minekube.com',
])

assertAll('src/content/docs/connect/quick-start.mdx', [
  'Microsoft/Xbox-authenticated Bedrock players can join with or without a linked Java account',
  'Offline/cracked Java players require the endpoint owner to opt in',
  'Bedrock players without valid Microsoft/Xbox authentication cannot join',
])

// The "Endpoint Token" tip is the support surface for Watch auth failures: it must name the token
// file (not the config that holds the endpoint name) and the org-owned case, and it must not send
// users to fix their organization selection or keep the old "If your get" typo.
assertAll('src/content/docs/connect/quick-start.mdx', [
  'Resetting the token in the',
  'invalidates the previous token immediately',
  'never in the Connector config that holds the',
  '`CONNECT_TOKEN` environment variable',
  'a trailing space or newline is a different token',
  'the endpoint name belongs to an organization',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/quick-start.mdx'),
  'If your get',
  'src/content/docs/connect/quick-start.mdx',
)

assertAll('src/content/docs/connect/connectors/plugin.md', [
  'Bedrock Identity',
  'No identity URLs, public keys, or capability settings are required',
  'Explicit operator overrides are preserved',
  '## Endpoint Token',
  '`plugins/connect/token.json`',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/connectors/plugin.md'),
  'Switch to the owning Minekube organization',
  'src/content/docs/connect/connectors/plugin.md',
)

assertAll('src/content/docs/connect/compatibility.md', [
  'Velocity snapshots',
  'NLogin',
  'AuthMe',
  'FastLogin',
  'Gate Lite with an online-mode backend',
  'AuthSession/passthrough for Lite backend routes is not available today',
  'Arclight/Ketting/Forge hybrids',
  'FabricProxy-Lite',
  'CrossStitch',
  'Polymer',
  'NeoForge 1.21.x / Proxy-Compatible-Forge through Connect',
  'Gate v0.69.1 fixed the open-bundle transition',
  'connect-java/issues/141',
  'connect-java/issues/140',
  'connect-java/pull/142',
  'PacketEvents-based Velocity plugins (including Sonar and some nLogin builds) | Fixed in Connect Java 0.15.5',
  'Connect does not currently tunnel the separate UDP transport',
  'connect/issues/159',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/compatibility.md'),
  'Product incompatibility',
  'src/content/docs/connect/compatibility.md',
)

// The two Bedrock version kicks seen in Discord support (2026-12-13: three reports in one
// day, Bedrock 26.70 x2 and Java 26.4). The section says whose move a kick is and points at
// the generated version page, so neither the "ours, not yours" split nor the page link can be
// dropped in a later rewrite. Generated page: src/content/docs/guide/supported-versions.md.
assertAll('src/content/docs/connect/compatibility.md', [
  'Outdated Geyser proxy',
  'Outdated Bedrock client',
  'The player can join with any client version inside the listed range',
  'there is nothing to change in the connector, backend, or firewall',
  '/connect/supported-versions',
])

// The ExploitShield netty.max_packet_bytes guard (support case 2026-12-31: Bedrock join dropped
// ~1 s after placement, closeInitiator=local_channel, closedBy=...RawFrameSizeGuard.write). The
// matrix row and the section are the two places a support answer starts from; keep the rule
// (default 2097151, old configs 100000), the symptom line, and the fix from being dropped.
assertAll('src/content/docs/connect/compatibility.md', [
  'ExploitShield with an old `netty.max_packet_bytes`',
  'ExploitShield packet-size guard',
  'an existing `plugins/ExploitShield/config.yml` is never rewritten on upgrade',
  'closeInitiator=local_channel',
  'closedBy=dev.exploit.shield.netty.RawFrameSizeGuard.write',
  'netty.max_packet_bytes: 2097151',
  '`netty.close_on_violation: false` stops the disconnect but still drops the oversized packet',
  'not a Connect or Bedrock setting',
])

assertAll('src/content/docs/connect/login-plugins.md', [
  'Connect v0.13.1 or newer',
  'premium autologin stays enabled',
  'login-reassert.enabled',
  'login-reassert.restore-full-profile',
  'new-uuid-creator: MOJANG',
  'On Velocity, Connect also',
  "restores the player's skin properties by default",
  'login-reassert:\n  enabled: true\n  restore-full-profile: false',
  'During pre-login, BungeeCord exposes no\nprofile-properties API on the pending connection, so `restore-full-profile` can re-assert the Mojang UUID and username\nbut cannot restore skin properties through this setting.',
  'protect the documented LibreLogin path by default; arbitrary-plugin guarantees depend on proxy ordering\nsupport',
  'Connect v0.13.1+ guarantees the LibreLogin path described above.',
  'strict after-all protection on\nVelocity requires the numeric-priority API;',
  'on legacy Velocity, Connect uses `PostOrder.LAST`',
  'another `LAST` handler\ncan still run after it depending on plugin load order.',
  'injects into the proxy\'s Netty pipeline after login',
  'such as PacketEvents-based plugins (Sonar, some nLogin builds)',
  'on an older install the action is an update to the current',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/login-plugins.md'),
  'Disable premium autologin in LibreLogin',
  'src/content/docs/connect/login-plugins.md',
)

// The rule table only described the pre-login conflict. Two shapes support actually hits were
// missing: a plugin that takes the login *packet* over and runs its own handshake (the
// `login-reassert` floor cannot help - it restores a decision, it cannot answer a handshake), and
// the passthrough rule that makes the `connect-player` exemption unusable on an offline-mode
// endpoint. Pin both, plus the link to the published contract.
assertAll('src/content/docs/connect/login-plugins.md', [
  'Hooks the login **packet** and runs its own authentication handshake',
  'no live client side to complete it',
  'not answer a handshake another plugin is waiting on',
  'which is why the first row alone is not enough to clear an auth plugin',
  'That exemption only fires where Connect authenticated the session',
  'Connect deliberately leaves `connect-player` unset',
  'A support answer cannot',
  'a plain Paper/Spigot server',
  '`login-reassert` is implemented on Velocity and BungeeCord',
  '[Login Plugin Integration](/connect/login-plugin-integration)',
])

// The bare "never forces online mode -> Compatible by design" row invited the wrong conclusion
// for packet-level plugins, which never touch the proxy's online-mode setting. The row has to
// keep the packet clause; dropping it is a regression, not a wording preference.
assertNotIncludes(
  readDoc('src/content/docs/connect/login-plugins.md'),
  'never forces online mode | Compatible by design',
  'src/content/docs/connect/login-plugins.md',
)

// The stall is bounded and cause-blind, not silent. Measured live on Paper 26.3-49 with
// packetevents 2.14.0 + connect-spigot 0.15.15 (control/cancel pair differing only by a cancel
// flag): the client gets nothing for ~30 s and is then dropped by the backend's own login
// timeout, with a line that names no cause. "usually with no kick message and nothing in the
// server log" overstated it and must not come back; the condition that keeps the bound honest
// (it belongs to the server and exists only while the handshake reaches it, since Connect has
// no login deadline of its own) is pinned together with it.
assertAll('src/content/docs/connect/login-plugins.md', [
  "the player is eventually dropped by your server's own login timeout",
  '`Took too long to log in`',
  'a line that names no cause',
  'is easily mistaken for a client or network problem',
  'Connect has no login deadline of its own',
  'It therefore only exists while the',
  'a plugin that swallows the handshake as well as the login packet',
  'nothing times out',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/login-plugins.md'),
  'nothing in the server log',
  'src/content/docs/connect/login-plugins.md',
)

// The stall is cause-blind only up to connector 0.15.15. connect-spigot 0.15.16 added
// `connect_login_stall_watchdog`, which sits upstream of the data handler that consumes
// LOGIN_START and emits ONE default-verbosity line ~10 s after the handshake when the login start
// never arrives. The public text has to say so, in the same place the cause-blind timeout is
// described, or operators and support keep telling users that nothing names the cause while the
// installed connector already named it. The sentence is version-gated on purpose (`0.15.16 and
// newer`) so it is not retrofit advice for older connectors, and it must keep the no-fix half:
// the line makes the stall visible, it does not end it and it does not complete the login.
// Dropping the gate, the line text, or the no-fix clause fails this check.
assertAll('src/content/docs/connect/login-plugins.md', [
  'On connect-spigot **0.15.16 and newer** the connector logs one named line for this stall',
  '`Connect tunneled login stalled: no LOGIN_START reached the connector within 10000 ms`, with the player,',
  'session and endpoint), so the stall can be attributed instead of guessed at - the line makes the stall visible, it does',
  'not end it and it does not complete the login.',
])

// The `connect-player` attribute contract lived only in the connector repository, so plugin
// authors reading the public guide could not find it (the route 404'd). It is a published,
// permanent contract: pin the exact attribute name, the Netty key, the constant, the single
// set-site, the passthrough-absent rule and the no-rename sentence, so a rename or a
// "passthrough is marked too" rewrite fails the build instead of shipping silently.
assertAll('src/content/docs/connect/login-plugin-integration.md', [
  '`connect-player` (exact, permanent)',
  'io.netty.util.AttributeKey.valueOf("connect-player")',
  'com.minekube.connect.api.ConnectAttributes.CONNECT_PLAYER',
  'com.minekube.connect.api.player.ConnectPlayer',
  'Velocity, BungeeCord, Spigot - one set-site covers all three',
  '`Auth#isPassthrough()` is `false`',
  'it is a passthrough session',
  '**`connect-player` is a permanent public contract.**',
  'it will **never be\nremoved or renamed**',
  'them exactly like a published method',
  'ConnectApi.getInstance()',
  'isConnectPlayer(uuid)',
  'no re-assert floor at all',
  'the code is the same three lines',
  // The ordering fact behind the packet-level row: the connector's own login path is triggered
  // by the login start packet, and a packet-level listener observes it first (live pipeline
  // dump: PacketEvents' decoder ahead of the vanilla decoder, both ahead of the connector's
  // data handler), so a plugin that consumes it leaves the login pending with no decision for a
  // re-assert to restore. Losing either half re-opens the "just re-assert it" answer.
  'the connector completes its own login only when',
  'receives the login start packet',
  'runs **upstream** of that handler',
  'leaves the login pending with nothing to complete it',
  'there is no login decision left to restore',
  "the only thing that ends the stall is the server's own login timeout",
])

// Plugin authors get the same fact on the contract page, next to the sentence it qualifies: from
// connect-spigot 0.15.16 the connector names this stall itself, one line, ~10 s after the
// handshake. It is version-gated and it still is not a fix - authors must not read it as Connect
// completing the login, and support must not read it as a reason to stop attributing the case.
assertAll('src/content/docs/connect/login-plugin-integration.md', [
  'On connect-spigot **0.15.16 and newer** the connector logs one named line for this stall',
  '`Connect tunneled login stalled: no LOGIN_START reached the connector within 10000 ms`, with the player,',
  'session and endpoint), so the stall can be attributed instead of guessed at - the line makes the stall visible, it does',
  'not end it and it does not complete the login.',
])

// The support-facing matrix needs the packet-level row too: it is where support answers start,
// and "High"/"do not upgrade Connect" are the two facts that keep a case from being misrouted.
assertAll('src/content/docs/connect/compatibility.md', [
  'Mojang sessionserver check - for example LoginTo 4.0.x with its premium mode enabled) | High |',
  'Packet-level premium autologin',
  'do not answer it with a Connect version upgrade',
  'the `connect-player` exemption only exists for Connect-authenticated sessions',
  '[integration contract](/connect/login-plugin-integration)',
])

assertAll('src/content/docs/connect/compatibility.md', [
  'Use Connect v0.13.1 or newer and keep premium autologin enabled',
])

assertNotIncludes(
  readDoc('src/content/docs/connect/compatibility.md'),
  'Known incompatible',
  'src/content/docs/connect/compatibility.md',
)

assertAll('src/content/docs/connect/connectors/gate.md', [
  'Current behavior',
  'Not supported today',
  'Connect -> Gate Lite -> Online Mode Backend',
  'Connect passthrough/AuthSession support',
])

assertAll('src/content/docs/connect/auth-api.md', [
  'The AuthSession API is not available in production yet',
  'Gate Lite behind Connect is different',
  'Use standard Gate with Connect enabled or the Connect Java Plugin',
])

assertAll('src/content/docs/changelog/index.md', [
  'template: splash',
  'title: Changelog',
  'latestBatch: January 2, 2027',
  '<details class="changelog-policy">',
  // The raw anchor is load-bearing: it opens the feed in a new tab instead of
  // navigating the docs app to a static .rss file.
  '<a href="/changelog.rss" target="_blank" rel="noreferrer">RSS</a>',
  // The entry policy is owned by the comms home and reproduced verbatim. It is
  // not a link-required rule: the next clause states the internal-repository
  // exception, and the page ships unlinked hosted entries under it. Do not
  // reword either half without that owner.
  'Entries link to the public release that contains the change. Parts of the platform, including the hosted Connect service, are developed in internal repositories; those entries carry a date and a description and are marked *internal repository, no public link*.',
  // The scope statement is testable on purpose: it names where coverage is
  // complete and where it is selective, instead of claiming completeness the
  // page cannot back. Do not restore a blanket "every change" claim.
  'For the Connect plugin, GeyserLite and Craftless it is complete from June 4, 2026',
  'for Geyserite from its first release on December 29, 2026, and for Vivianite from its first release on January 2, 2027',
  'GeyserLite was retired in December 2026 in favour of Geyserite',
  'For Gate and the hosted Connect service it is selective',
  'ViaLite was retired in January 2027 in favour of Vivianite',
  '<!--@include: ./2027-01-02.md-->',
  '<!--@include: ./2027-01-01.md-->',
  '<!--@include: ./2026-12-31.md-->',
  '<!--@include: ./2026-12-30.md-->',
  '<!--@include: ./2026-12-29.md-->',
  '<!--@include: ./2026-12-27.md-->',
  '<!--@include: ./2026-12-24.md-->',
  '<!--@include: ./2026-12-21.md-->',
  '<!--@include: ./2026-12-03.md-->',
  '<!--@include: ./2026-09-27.md-->',

  '<!--@include: ./2026-09-14.md-->',
  '<!--@include: ./2026-08-24.md-->',
  '<!--@include: ./2026-08-08.md-->',
  '<!--@include: ./2026-07-27.md-->',
])

assertAll('src/components/MarkdownContent.astro', [
  "id === 'changelog'",
  '<ChangelogShell>',
])

assertAll('src/components/ChangelogShell.astro', [
  'Filter changelog by product',
  'Subscribe to RSS',
  'View LLM docs',
  'const products = ["All products", "Connect", "Connect plugin", "Gate", "Geyserite", "Vivianite", "Craftless", "GeyserLite", "ViaLite"]',
  'group.className = "changelog-date-group"',
  'entry.classList.add("changelog-entry")',
  'visible.at(-1)?.setAttribute("data-rail-end", "")',
  'changelog-entry-node',
  'changelog-backdrop-dots',
  'position: sticky',
])

assertAll('src/components/Header.astro', [
  "changelog('connect')",
  "changelog('geyserite')",
  "changelog('vivianite')",
])

assertAll('src/content/docs/changelog/2027-01-02.md', [
  'date: 2027-01-02',
  '[what changes for you](/gate/vialite)',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.90.0',
  'gate/releases/tag/v0.90.1',
  'gate/releases/tag/v0.91.0',
  'geyserite/releases/tag/v0.5.2',
  'vivianite/releases/tag/v0.1.1',
  'vivianite/releases/tag/v0.1.2',
  'connect-java/releases/tag/0.16.5',
])

assertAll('src/content/docs/changelog/2027-01-01.md', [
  'date: 2027-01-01',
  // Every product in the batch links a release that has downloadable assets.
  'geyserlite/releases/tag/v0.7.16',
])

assertAll('src/content/docs/changelog/2026-12-31.md', [
  'date: 2026-12-31',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.88.5',
  'gate/releases/tag/v0.88.4',
  'gate/releases/tag/v0.88.3',
  'gate/releases/tag/v0.88.2',
  'gate/releases/tag/v0.88.1',
  'gate/releases/tag/v0.88.0',
  'gate/releases/tag/v0.87.7',
  'gate/releases/tag/v0.87.6',
  'gate/releases/tag/v0.87.5',
  'gate/releases/tag/v0.87.4',
  'connect-java/releases/tag/0.16.4',
  'geyserite/releases/tag/v0.5.0',
  'geyserite/releases/tag/v0.5.1',
])

assertAll('src/content/docs/changelog/2026-12-30.md', [
  'date: 2026-12-30',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.87.3',
  'geyserite/releases/tag/v0.3.1',
  'gate/releases/tag/v0.87.2',
  'gate/releases/tag/v0.87.1',
  'connect-java/releases/tag/0.16.2',
  'geyserite/releases/tag/v0.3.0',
  'geyserite/releases/tag/v0.4.0',
  'geyserite/releases/tag/v0.4.1',
])

assertAll('src/content/docs/changelog/2026-12-29.md', [
  'date: 2026-12-29',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.87.0',
  'gate/releases/tag/v0.86.1',
  'gate/releases/tag/v0.86.0',
  'gate/releases/tag/v0.85.2',
  'geyserite/releases/tag/v0.2.0',
  'geyserite/releases/tag/v0.1.0',
])

assertAll('src/content/docs/changelog/2026-12-27.md', [
  'date: 2026-12-27',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.85.0',
  'gate/releases/tag/v0.84.18',
])

assertAll('src/content/docs/changelog/2026-12-24.md', [
  'date: 2026-12-24',
  // Every product in the batch links a release that has downloadable assets.
  'connect-java/releases/tag/0.16.1',
])

assertAll('src/content/docs/changelog/2026-12-21.md', [
  'date: 2026-12-21',
  // Every product in the batch links a release that has downloadable assets.
  'gate/releases/tag/v0.84.0',
  'gate/releases/tag/v0.84.1',
  'gate/releases/tag/v0.84.4',
  'gate/releases/tag/v0.84.9',
  'gate/releases/tag/v0.84.13',
  'gate/releases/tag/v0.84.15',
  'gate/releases/tag/v0.84.17',
  'geyserlite/releases/tag/v0.7.9',
  'geyserlite/releases/tag/v0.7.15',
])

assertAll('src/content/docs/changelog/2026-12-03.md', [
  'date: 2026-12-03',
  // Every product in the batch links a release that has downloadable assets.
  'connect-java/releases/tag/0.16.0',
  'connect-java/releases/tag/0.15.20',
  'geyserlite/releases/tag/v0.7.7',
  'gate/releases/tag/v0.83.4',
  'gate/releases/tag/v0.80.2',
  // The Minekube and Akua post is linked once it is live.
  '<!-- add link to /blog/minekube-and-akua when live -->',
])

assertAll('src/content/docs/changelog/2026-09-27.md', [
  'date: 2026-09-27',
  // Every product in the batch links a release that has downloadable assets.
  'connect-java/releases/tag/0.15.16',
  'connect-java/releases/tag/0.15.15',
  'geyserlite/releases/tag/v0.5.31',
  'gate/releases/tag/v0.74.0',
  'gate/releases/tag/v0.74.28',
  'gate/releases/tag/v0.74.27',
])

assertAll('src/content/docs/changelog/2026-09-14.md', [
  'date: 2026-09-14',
  // Every product in the batch links a release that has downloadable assets.
  'connect-java/releases/tag/0.15.13',
  'gate/releases/tag/v0.73.13',
  'geyserlite/releases/tag/v0.5.27',
])

assertAll('src/content/docs/changelog/2026-08-08.md', [
  'date: 2026-08-08',
  'Every Connect endpoint now accepts Microsoft/Xbox-authenticated Bedrock players without requiring a linked Java account by default',
  'connect-java/releases/tag/0.15.3',
  'gate/releases/tag/v0.71.1',
  'geyserlite/releases/tag/v0.5.2',
])

assertAll('src/content/docs/changelog/2026-08-24.md', [
  'date: 2026-08-24',
  // Every product in the batch links a release that has downloadable assets.
  'connect-java/releases/tag/0.15.9',
  'gate/releases/tag/v0.71.3',
  'geyserlite/releases/tag/v0.5.21',
  'craftless/releases/tag/v0.3.7',
])

assertAll('src/content/docs/changelog/2026-07-27.md', [
  'date: 2026-07-27',
  // Entries with no public citation say so in the slot a release link occupies.
  '(Internal repository, no public link.)',
])

assertAll('src/pages/changelog.rss.ts', [
  // One item per entry, pointing at the entry's permanent post page - the
  // mapping Discord announcements and other consumers read after deploy.
  "from '../plugins/changelog-entries.mjs'",
  'const {entries} = loadChangelog()',
  'link: `${site}${entry.url}`',
  // Feed readers strip unknown elements, which would drop the badge marker.
  'const flatten',
  "<strong>$1</strong>",
  // A subscriber never sees the page's scope paragraph - the channel
  // description sets their expectation once and permanently, so it has to
  // carry the same scope statement. Page and feed ship together or neither.
  "description: \"What's new in Connect, Gate, Geyserite, Vivianite and everything else we build. Not every change to Gate and the hosted Connect service is listed.\"",
])

// Per-entry changelog pages: every entry has its own permanent URL at
// /changelog/post/<YYYY-MM-DD>-<slug>/. The headline text defines the slug, so
// renaming a headline changes its URL and needs a 301 in worker.mjs (AGENTS.md).
assertAll('src/plugins/changelog-entries.mjs', [
  "export const POST_PREFIX = '/changelog/post/'",
  'export const SLUG_MAX = 60',
  'duplicate changelog post slug',
  'not included in index.md',
  'isoDateFromLabel',
])
assertAll('src/plugins/changelog-posts.mjs', [
  "name: 'changelog-posts'",
  'changelog-posts:',
  "path.join(out, slug, 'index.html')",
])
assertAll('src/plugins/markdown.mjs', [
  'changelogEntryLinks',
  'changelog-entry-title-link',
])
assertAll('src/components/ChangelogPost.astro', [
  'class="changelog-post"',
  'Back to the changelog',
  'Internal repository, no public link.',
])
assertAll('src/pages/changelog/post/[slug].astro', [
  'getStaticPaths',
  'StarlightPage',
  'ChangelogPost',
])
assertAll('src/components/ChangelogShell.astro', [
  'changelog-entry-title-link',
])
// NOTE: .web/AGENTS.md is a protected file; its permalink wording (see PR body)
// is applied by Robin, so it is deliberately not asserted here.
assertAll('package.json', [
  'node scripts/check-changelog-posts.mjs',
])
assertAll('../.github/workflows/workflow.yml', [
  'bun run check:changelog-posts',
])

// Redirects have one owner: the Worker, from the table of moved.mjs (check-old-urls.mjs walks them all)
assertMissing('public/_redirects')
assertAll('moved.mjs', [
  "'/guide/changelog': '/changelog/'",
  "'/.well-known/llms.txt': '/llms.txt'",
  "'/.well-known/llms-full.txt': '/llms-full.txt'",
])

const sidebars = readDoc('src/sidebars.ts')
assertNotIncludes(sidebars, "label: 'Developers API'", 'src/sidebars.ts')
assertNotIncludes(sidebars, "link: '/connect/api/", 'src/sidebars.ts')
assertAll('src/sidebars.ts', [
  // The published contract has to be reachable from the docs nav, next to the page it belongs
  // to; a page nobody can navigate to is still unpublished.
  "link: '/connect/login-plugin-integration'",
])

assertAll('moved.mjs', [
  "export const siteOrigin = 'https://minekube.com'",
])

assertAll('src/plugins/llms.ts', [
  String.raw`/^changelog\/20/`,
])

assertAll('public/_headers', [
  'rel="llms-txt"',
  'rel="llms-full-txt"',
  'Content-Type: text/markdown; charset=utf-8',
])

assertAll('package.json', [
  '@astrojs/starlight',
  'node scripts/check-llms.mjs',
])

for (const path of [
  'src/content/docs/connect/api/index.md',
  'src/content/docs/connect/api/clients.md',
  'src/content/docs/connect/api/authentication.md',
  'src/content/docs/connect/api/super-endpoints.md',
  'src/content/docs/connect/api/examples.md',
  'src/content/docs/connect/api/javaexample/SamplePlugin.java',
  'src/content/docs/connect/api/goexample/example_test.go',
  'src/content/docs/connect/api/goexample/go.mod',
  'src/content/docs/connect/api/goexample/go.sum',
]) {
  assertMissing(path)
}

for (const path of ['src/content/docs/connect/overview.md', 'src/content/docs/connect/adoption-plan.md']) {
  assertNotIncludes(readDoc(path), '/connect/api/', path)
}

console.log('Docs content assertions passed.')

// The docs of Gate are on this site. Only the install scripts and the lists of extensions are still on gate.minekube.com
for (const file of readdirSync(resolve(fileURLToPath(root), 'src'), {recursive: true})) {
  if (!/\.(mdx?|astro|ts)$/.test(file)) continue
  const old = readDoc(`src/${file}`).match(/(?:\]\(|href[=:]\s*["'{`]*)https:\/\/gate\.minekube\.com(?!\/install)[^\s)"'`]*/)
  if (old) throw new Error(`src/${file} links to the old docs of Gate, its pages are under /gate/ here: ${old[0]}`)
}
