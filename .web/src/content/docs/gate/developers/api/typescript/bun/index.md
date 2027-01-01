---
title: "Bun"
description: "Develop with Gate Bun TypeScript API for ultra-fast Minecraft proxy applications. Modern runtime for high-performance server development."
titleIcon: bun
head:
  - tag: title
    content: "Gate Bun API - Fast TypeScript Minecraft Development"
---

You can use the following `bunfig.toml` to install the dependencies from the `buf.build` registry.

:::code-group

```toml title="bunfig.toml"
<!--@include: @gate/.web/docs/developers/api/typescript/bun/bunfig.toml-->
```

:::

To install dependencies:

:::code-group

```bash title="bun"
bun add @buf/minekube_gate.connectrpc_es@latest
```

```bash title="pnpm"
pnpm add @buf/minekube_gate.connectrpc_es@latest
```

```bash title="npm"
npm install @buf/minekube_gate.connectrpc_es@latest
```

```bash title="yarn"
yarn add @buf/minekube_gate.connectrpc_es@latest
```

:::

Refer to the [ConnectRPC](https://connectrpc.com/docs/node/using-clients) documentation for more information on how to use ConnectRPC with TypeScript on server side.

:::tip[Browser support]

To use the Gate API in the browser, check out the [Web](/gate/developers/api/typescript/web/) documentation.

:::

:::code-group

```ts title="index.ts"
<!--@include: @gate/.web/docs/developers/api/typescript/bun/index.ts-->
```

:::

## Sample project

This sample project is located in the [`docs/developers/api/typescript/bun`](https://github.com/minekube/gate/tree/master/.web/docs/developers/api/typescript/bun) directory.

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
[
  {
    "name": "server1",
    "address": "localhost:25566",
    "players": 0
  },
  {
    "name": "server2",
    "address": "localhost:25567",
    "players": 0
  },
  {
    "name": "server3",
    "address": "localhost:25568",
    "players": 0
  },
  {
    "name": "server4",
    "address": "localhost:25569",
    "players": 0
  }
]
```

This project was created using `bun init` in bun v1.1.26. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.
