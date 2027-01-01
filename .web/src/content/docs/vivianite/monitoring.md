---
title: "Monitoring"
description: "Send metrics, a trace of each login and a record of each session from Vivianite to OpenTelemetry, and look at them in Grafana."
---

Vivianite can tell an [OpenTelemetry](https://opentelemetry.io) collector how it is doing:

- **Metrics**, such as who plays with which version, how much traffic they need and how long translations take
- **A trace for each login**, which shows how long every step took and where it failed
- **One record at the end of each session**, with everything that the player used

It is off until you say where the collector is.

## What you see

Who plays, and with which version:

![Panel: four players with 1.8, 1.20.1, 1.21.4 and 26.3 on a server with 1.21.4](/images/vivianite-monitoring-players.png)

Why somebody couldn't join:

![Panel: login errors over time, by their reason and the step at which they happened](/images/vivianite-monitoring-errors.png)

What a login waits for:

![Panel: how long each step of a login takes, from the handshake to the configuration](/images/vivianite-monitoring-login.png)

There is more on the [whole dashboard](/images/vivianite-monitoring.png), such as traffic, memory and a list of all sessions.

## Turn it on

Use the environment variables of OpenTelemetry:

```bash
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
export OTEL_SERVICE_NAME=lobby-versions
./vivianite --server 127.0.0.1:25565
```

Vivianite speaks OTLP over HTTP (`http/protobuf`), which collectors expect on port 4318. It doesn't speak gRPC, which is on port 4317. A token for the collector belongs into `OTEL_EXPORTER_OTLP_HEADERS`.

## With Gate

If [Gate reports to a collector](https://gate.minekube.com/guide/otel/), Vivianite does too, under the name of Gate with `-vivianite` at the end. Gate uses gRPC by default, so choose the protocol that both speak:

```bash
export OTEL_METRICS_ENABLED=true
export OTEL_TRACES_ENABLED=true
export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
gate
```

## Try it with Grafana

With Docker, this starts a collector and a finished dashboard on your machine:

```bash
git clone --depth 1 https://github.com/minekube/vivianite
docker compose -f vivianite/docs/telemetry/compose.yaml up
```

Start Vivianite with the endpoint from above, and open `http://127.0.0.1:3000`. This is there to try things out. For a real server, use a collector and a storage of your own, and import the dashboard from `docs/telemetry/dashboard.json`.

## What is sent about players

Nothing tells who a player is: no name, UUID, address or chat. Only if you set `VIVIANITE_TELEMETRY_PLAYERS` to `uuid` or `name`, the record of each session has that in it. These are personal data in many countries.

[All metrics, traces and records](https://github.com/minekube/vivianite/blob/main/docs/telemetry.md#metrics) are listed in the repository.
