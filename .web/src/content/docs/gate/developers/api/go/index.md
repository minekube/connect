---
title: "Go Client"
description: "Build Minecraft proxy extensions with Gate Go API. Complete guide with installation, examples, and ConnectRPC integration."
titleIcon: go
head:
  - tag: title
    content: "Gate Go API - Minecraft Proxy Development in Go"
---

Gate offers two powerful approaches to integrate with Go applications:

<!--@include: ../../../includes/_integration-options.md-->

If you choose to use the HTTP API Client, follow along below.

## HTTP API Client

1. Install the required packages:

```bash
go get buf.build/gen/go/minekube/gate/connectrpc/go@latest
go get buf.build/gen/go/minekube/gate/protocolbuffers/go@latest
```

2. Example usage:

```go
<!--@include: @gate/.web/docs/developers/api/go/main.go-->
```

3. Run the example:

```bash
go run .
{
  "servers": [
    {
      "name": "server2",
      "address": "localhost:25567"
    },
    {
      "name": "server3",
      "address": "localhost:25568"
    },
    {
      "name": "server4",
      "address": "localhost:25569"
    },
    {
      "name": "server1",
      "address": "localhost:25566"
    }
  ]
}
```

This example project is located in the [`docs/developers/api/go`](https://github.com/minekube/gate/tree/master/.web/docs/developers/api/go) directory.

:::note[Learn More]
For more details on using ConnectRPC with Go, check out the [ConnectRPC Documentation](https://connectrpc.com/docs/go/getting-started#make-requests).
:::
