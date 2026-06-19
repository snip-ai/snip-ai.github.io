---
title: Installation
description: Install snip in two plugin commands; the binary downloads itself on first run and activates from the next session — no installer, no settings.json edits.
badges:
  - { text: "Getting started", variant: accent }
  - { text: "~1 min", variant: neutral }
---

snip ships as a Claude Code plugin. You install it with two slash-commands, and it fetches its own optimizer binary in the background on first run. There is nothing else to download and nothing to configure.

## Install

Run these two commands in Claude Code, in order:

```text
/plugin marketplace add snip-ai/snip
/plugin install snip@snip
```

The first registers the `snip-ai/snip` marketplace; the second installs the plugin from it. That is the entire install. The plugin itself is tiny — just the hooks and slash-commands that let snip sit between a tool and the model.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">No installer, no settings.json edits</div>
    <div class="callout__body">snip never patches your <code>settings.json</code> and there is no separate installer to run — the plugin registers its hooks declaratively. To remove snip entirely, just uninstall the plugin.</div>
  </div>
</div>

## What Happens On First Run

Installing the plugin does not yet put the optimizer binary on disk. That happens lazily, the first time you start a session.

On the first session start, snip launches a detached background bootstrap that:

1. Downloads the prebuilt binary for your platform from the project's GitHub releases.
2. Verifies the download against its published checksum.
3. Installs it under your OS data dir (not your project).

Because this runs detached, your first session is never blocked waiting on it — but it also means the **first session passes through unoptimized while the binary downloads**. The binary is active from the **next** session onward. From then on, the hooks invoke it by absolute path, so no `PATH` changes are ever needed.

If anything goes wrong during the download — you are offline, the platform is unsupported, the checksum does not match — snip installs nothing and the hooks simply pass your tool output through unchanged. snip can never break Claude Code.

## Platforms

snip ships four prebuilt binaries:

| Platform | Architecture | Status |
|---|---|---|
| macOS | arm64 (Apple Silicon) | supported |
| macOS | x64 (Intel) | supported |
| Linux | x64 | supported |
| Windows | x64 | supported |
| Linux | arm64 (aarch64) | not built → pass-through |

On Windows, snip's hooks run through Git Bash — already required by Claude Code's Bash tool, so there is nothing extra to install.

On arm64 Linux there is no prebuilt binary, so the hooks degrade to pass-through: you get the original, unoptimized tool output and nothing breaks.

## Where snip Lives

All of snip's state — its binary, config, the stats database, the session cache, and overflow spills — lives under one per-OS data dir. snip **never** writes to your source files.

| Platform | Data dir |
|---|---|
| macOS | `~/Library/Application Support/snip` |
| Windows | `%APPDATA%\snip` (i.e. `…\AppData\Roaming\snip`) |
| Linux | `$XDG_DATA_HOME/snip` (default `~/.local/share/snip`) |

The binary itself lands at `<data-dir>/bin/snip` (`snip.exe` on Windows).

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Relocating the data dir</div>
    <div class="callout__body">Set the <code>SNIP_HOME</code> environment variable to override the location above. Everything snip stores then lives under that path instead.</div>
  </div>
</div>

## Verify It Works

Once the binary is active (from the second session onward), check it with:

```text
/snip-status
```

That reports the version, the master switch, and the per-optimizer state. If it shows a version, snip is installed and running. For your first real check of savings, see the [Quick start]({{ '/docs/quick-start/' | relative_url }}).

## Updates

Updates follow the **plugin** version — there is no self-update command. When you update the plugin through Claude Code, snip reconciles the binary in the background. Two things trigger that reconcile:

- **On session start**, snip runs a throttled version check (~once every 24 hours). If the binary no longer matches the plugin version, it re-downloads the matching one in the background, active next session.
- **`/snip-update`** runs that same check immediately, on demand. The matching binary still activates from the next session.

## Uninstall

Remove the plugin from Claude Code. That stops snip entirely — its hooks are gone, so every tool call returns its original output.

To also clear snip's state, delete the data dir for your platform (see [Where snip lives](#where-snip-lives)).

## Advanced: Environment Overrides

For tests, CI, or mirrored release hosting, three environment variables override the defaults:

| Variable | Overrides |
|---|---|
| `SNIP_HOME` | the data dir where the binary and all state live |
| `SNIP_RELEASES_API` | the GitHub releases endpoint used to resolve the latest version |
| `SNIP_DOWNLOAD_BASE` | the base URL the prebuilt binary archive is downloaded from |

Most users never touch these.

## See Also

- [Quick start]({{ '/docs/quick-start/' | relative_url }}) — your first savings check with `/snip-status` and `/snip-gain`.
- [Troubleshooting & FAQ]({{ '/docs/troubleshooting/' | relative_url }}) — if the binary never activates or savings stay at zero.
