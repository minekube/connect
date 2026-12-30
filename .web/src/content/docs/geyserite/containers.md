---
title: "Docker and Kubernetes"
description: "Run Geyserite as a container with Docker, Docker Compose or Kubernetes: ports, volume, health check and memory limit."
---

The image is `ghcr.io/minekube/geyserite`, for amd64 and arm64. `latest` is the newest release, and each release has a tag of its own, such as `v0.3.0`.

## Docker

Replace the address of your Java server, and `203.0.113.7` with the public address that players use:

:::code-group

```bash title="docker run"
docker run -d --name geyserite --restart unless-stopped \
  -p 19132:19132/tcp -p 19132:19132/udp -v geyserite:/data \
  -e GEYSER_JAVA_ADDRESS=java.example.com \
  -e GEYSER_BEDROCK_SIGNALING_ADVERTISE_ADDRESSES=203.0.113.7 \
  ghcr.io/minekube/geyserite
```

```yaml title="compose.yaml"
services:
  geyserite:
    image: ghcr.io/minekube/geyserite
    restart: unless-stopped
    ports:
      - 19132:19132/tcp
      - 19132:19132/udp
    environment:
      GEYSER_JAVA_ADDRESS: java.example.com
      GEYSER_BEDROCK_SIGNALING_ADVERTISE_ADDRESSES: 203.0.113.7
    volumes:
      - geyserite:/data

volumes:
  geyserite:
```

:::

- **Why the public address?** A container doesn't know the address that players use. Geyserite tells it to them for the second half of the connection, so without the right one they [can't join](/geyserite/troubleshooting#bedrock-players-can-t-connect).
- **Is your Java server on the same machine?** `127.0.0.1` means the container itself here. Use the name of the other container, or the address of the machine.
- **Keep the volume.** `/data` has the config and the key that players trust.
- **Every option of the config** also works as an environment variable, such as `GEYSER_BEDROCK_PORT` for `bedrock.port`. See [Configuration](/geyserite/configuration#three-ways-to-set-an-option).

## Put files into the volume

The image has no shell, so copy files from outside, such as the key of [Floodgate](/geyserite/accounts#floodgate-for-players-without-a-java-account) or a config that you have edited:

```bash
docker cp key.pem geyserite:/data/key.pem
docker restart geyserite
```

`docker cp geyserite:/data/config.yml .` gets the config out. The user 65532 has to be able to read all files.

## Lock it down

Geyserite runs as the user 65532, needs no capabilities and only writes to `/data`. So these options work:

```bash
--read-only --cap-drop ALL --memory 256m
```

It reads the memory limit of its container and keeps to it. [How much it needs](/geyserite/memory)

## Kubernetes

`/data` has to belong to the user 65532. Signaling answers on the Bedrock port, so no program has to be started for the health check:

```yaml
spec:
  enableServiceLinks: false # Or a Service named "geyser-bedrock" sets GEYSER_BEDROCK_PORT, which Geyserite ignores
  securityContext:
    fsGroup: 65532
  containers:
    - name: geyserite
      image: ghcr.io/minekube/geyserite:v0.3.0
      env:
        - { name: GEYSER_JAVA_ADDRESS, value: java.example.com }
        - { name: GEYSER_BEDROCK_SIGNALING_ADVERTISE_ADDRESSES, value: 203.0.113.7 }
      ports:
        - { containerPort: 19132, protocol: TCP }
        - { containerPort: 19132, protocol: UDP }
      readinessProbe:
        httpGet: { path: /v1/join, port: 19132 } # With a certificate for signaling also scheme: HTTPS
      volumeMounts:
        - { name: data, mountPath: /data }
  volumes:
    - name: data
      persistentVolumeClaim: { claimName: geyserite }
```

A Service has to expose port 19132 for TCP and UDP, at the address that you set above.

The config can also be a read-only file in another folder, such as `--config /etc/geyserite/config.yml`. The rest stays in `/data`, except for the logins of `saved-user-logins`, which are next to the config. If you use those, keep the config in `/data`.

When the pod stops, players are told that the server stops, and the process ends after about a second.
