# Scanvg

Client-side scan command builder and network recon helper. Runs entirely in the
browser and is hosted on GitHub Pages — **no packets are ever sent from this
app**. Scanvg only *generates* commands; you run them in your own terminal.

It is part of the [project hub](https://sergiogbernardo.github.io/), alongside
[Bytevg](https://sergiogbernardo.github.io/Bytevg/) and
[Translatorvg](https://sergiogbernardo.github.io/Translatorvg/).

## Why a builder instead of a real scanner

A browser cannot open raw TCP sockets, ARP-scan a LAN, or enumerate devices —
the sandbox forbids it, and a public HTTPS page (GitHub Pages) is additionally
blocked from reaching private IPs. So a faithful in-browser port scanner is not
possible. Scanvg embraces that: it builds correct `nmap` / `masscan` /
`rustscan` / `arp-scan` / `netdiscover` / `fping` commands, and shows the
network information the browser *can* read about your own connection.

## Features

- **Command builder** — target (IP / host / CIDR), port presets or custom
  ranges, scan type (connect / SYN / UDP / host discovery), service & OS
  detection, timing and rate. Output adapts per tool, with a copy button and a
  per-flag explanation.
- **Sua rede** — public IP / ASN / geo, client & browser info, best-effort local
  IP via WebRTC (usually mDNS-masked), and a pure-JS CIDR calculator.
- **Port reference** — searchable, risk-tagged catalog of well-known ports; send
  any port straight into the builder.

## Stack

React + TypeScript + Vite + Tailwind. No backend, no tracking.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build      # outputs to dist/
npm run preview
```

The Vite `base` is `/Scanvg/` to match GitHub Pages. Deployment is automated by
`.github/workflows/deploy.yml` on every push to `main`.

## Ethics

Only scan systems and networks you are authorized to test. The tool generates
commands; responsibility for running them is entirely yours.
