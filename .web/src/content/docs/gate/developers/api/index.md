---
title: "Gate HTTP API"
description: "Complete Gate API documentation for building Minecraft proxy extensions with multiple programming language support."
head:
  - tag: title
    content: "Gate API Documentation - Minecraft Proxy Development"
---

Gate provides a powerful API that exposes its functionality to a wide ecosystem of languages and tools. Using modern technologies like Protocol Buffers, gRPC, and ConnectRPC with schemas managed through buf.build.

## Quick Start

Simply enable the API in Gate's configuration, choose your preferred language's client library, and start building!

:::code-group

```yaml title="config.yml"
api:
  enabled: true
  bind: localhost:8080
```

:::

Configuration management is versioned: `GetConfig` returns an opaque version,
and `ApplyConfig` requires a matching `if_match` value. It accepts either a
complete YAML/JSON configuration or an RFC 7396 JSON Merge Patch. Runtime
application is limited to route changes in an already-enabled Java Lite
configuration; restart-required changes are rejected.

<!--@include: ../../includes/_sdks.md-->

## Features

:::note[Why Gate API?]
The HTTP API enables you to build and deploy functionality independently from your proxy - perfect for rapid iteration without disrupting your players.
:::

<div class="mk-cards not-content">
<div><strong>Independent Updates</strong><span>Apply proven live-safe changes without restarting Gate or disconnecting players</span></div>
<div><strong>Cross-Language Support</strong><span>Access Gate's core functionality from any programming language</span></div>
<div><strong>Plugin Development</strong><span>Build extensions and plugins in your preferred language</span></div>
<div><strong>Automation</strong><span>Automate server registration and management tasks</span></div>
<div><strong>Custom Tools</strong><span>Create administrative interfaces and management tools</span></div>
<div><strong>Integration</strong><span>Connect Gate with external systems and services</span></div>
</div>

:::tip[Learn More]
To understand the key technologies used in Gate's API, check out the [Glossary](/gate/developers/api/glossary).
:::
