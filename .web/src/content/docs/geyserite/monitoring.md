---
title: "Monitoring"
description: "Send metrics, a trace of each login and a record of each session from Geyserite to OpenTelemetry, and look at them in Grafana."
---

Geyserite can tell an [OpenTelemetry](https://opentelemetry.io) collector how it is doing:

- **Metrics**, such as how many players are online, how much traffic they need and how much memory is left
- **A trace for each login**, which shows how long every step took and where it failed
- **One record at the end of each session**, with everything that the player used

It is off until you say where the collector is.

## Turn it on

```yaml
telemetry:
  endpoint: "http://127.0.0.1:4318"
  interval: 60
  player-identity: none
```

The environment variables of OpenTelemetry work too, and come before the config:

```bash
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318 OTEL_SERVICE_NAME=lobby-proxy ./geyserite
```

Geyserite speaks OTLP over HTTP (`http/protobuf`), which collectors expect on port 4318. It doesn't speak gRPC, which is on port 4317. A token for the collector belongs into `OTEL_EXPORTER_OTLP_HEADERS`.

## Try it with Grafana

With Docker, this starts a collector and a finished dashboard on your machine:

```bash
git clone --depth 1 https://github.com/minekube/geyserite
docker compose -f geyserite/docs/telemetry/compose.yaml up
```

Start Geyserite with the endpoint from above, and open `http://127.0.0.1:3000`. It shows players, traffic, joins, login errors and memory. This is there to try things out. For a real server, use a collector and a storage of your own, and import the dashboard from `docs/telemetry/dashboard.json`.

## What is sent about players

Nothing tells who a player is: no name, UUID, address, chat or token. Only if you set `player-identity` to `uuid` or `name`, the record of each session has that in it. With Floodgate, the UUID contains the Xbox ID. These are personal data in many countries.

[All metrics, traces and records](https://github.com/minekube/geyserite/blob/main/docs/telemetry.md#metrics) are listed in the repository.

## A health check

`geyserite --health` succeeds if the Geyserite that runs in the same folder takes players. In Kubernetes, ask [the Bedrock port](/geyserite/containers#kubernetes) instead.
