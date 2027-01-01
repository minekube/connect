---
title: "Docker and Kubernetes"
description: "Run Vivianite as a container with Docker, Docker Compose or Kubernetes, next to your proxy or your server."
---

The image is `ghcr.io/minekube/vivianite`, for amd64 and arm64. `latest` is the newest release, and each release has a tag of its own, such as `v0.1.0`. What stands behind the image are the [options of the program](/vivianite/configuration#options).

## Docker

In one network with your proxy and your server, here called `paper`:

:::code-group

```yaml title="compose.yaml"
services:
  vivianite:
    image: ghcr.io/minekube/vivianite
    command: ["--listen", "0.0.0.0:25566", "--server", "paper:25565"]
    restart: unless-stopped
```

```bash title="docker run"
docker run -d --name vivianite --restart unless-stopped \
  --network minecraft \
  ghcr.io/minekube/vivianite --listen 0.0.0.0:25566 --server paper:25565
```

:::

Your proxy then has `vivianite:25566` as the address of the server.

- **Listen on `0.0.0.0`.** `127.0.0.1` means the container itself, and nobody else could reach it.
- **Don't publish the port.** Whoever reaches it gets to your server [without the login of the proxy](/vivianite/standalone#keep-the-door-closed). In the network of the containers, the proxy finds it by its name.
- **Your server** still needs [online mode off and the forwarding of your proxy](/vivianite/standalone#the-server-has-to-trust-your-proxy).

For more than one server, mount [a file](/vivianite/configuration#more-than-one-server) and use `--config /vivianite.json`.

## Lock it down

Vivianite runs as the user 65532, needs no capabilities and writes nothing to the disk. So these options work:

```bash
--read-only --cap-drop ALL
```

## Kubernetes

As a second container in the pod of the server, so that nothing but the port of Vivianite has to be reachable:

```yaml
spec:
  containers:
    - name: vivianite
      image: ghcr.io/minekube/vivianite
      args: ["--listen", "0.0.0.0:25566", "--server", "127.0.0.1:25565"]
      ports:
        - { containerPort: 25566, protocol: TCP }
      readinessProbe:
        tcpSocket: { port: 25566 }
      securityContext:
        readOnlyRootFilesystem: true
        allowPrivilegeEscalation: false
        capabilities: { drop: [ALL] }
```

The Service of the server then leads to port 25566. Let a NetworkPolicy allow only your proxy, and only to port 25566: the port of the server itself has to stay closed as well.
