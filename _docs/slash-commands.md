---
title: Slash-commands
description: The six /snip-* slash-commands you type in Claude Code — check savings, status, configuration, and the master switch — with sample output.
badges:
  - { text: "Getting started", variant: accent }
  - { text: "6 commands", variant: dark }
---

## The Command Surface

snip exposes its meta-commands as Claude Code slash-commands: you type them straight into the prompt, the same way you run any other `/command`. There are exactly six, and that is the whole user-facing surface. Everything else snip does — compacting Read, Bash, Grep, and Glob output — happens automatically through hooks; you never invoke those by hand.

Two of the six are read-only reports (`/snip-gain`, `/snip-status`). The other four change behavior (`/snip-config`, `/snip-enable`, `/snip-disable`, `/snip-update`). All of them are safe to run any time.

| Command | Args | What it does |
|---|---|---|
| `/snip-gain` | `[--history]` | NET token-savings analytics (input saved − induced re-read cost) |
| `/snip-status` | — | version, master switch, per-optimizer state |
| `/snip-config` | `get\|set\|list\|reset [path] [value]` | read or change configuration by dotted path |
| `/snip-enable` | — | flip the master switch on |
| `/snip-disable` | — | flip the master switch off (all hooks pass through unchanged) |
| `/snip-update` | — | re-check the version and fetch the matching binary in the background |

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">A surface is a tool, a hook is the wiring</div>
    <div class="callout__body">Throughout snip's docs, a <strong>surface</strong> is a Claude Code tool snip optimizes (Read, Bash, Grep, Glob) and a <strong>hook</strong> (<code>PreToolUse</code> / <code>PostToolUse</code>) is the point where snip intercepts it. The commands on this page report on and control that machinery; they don't run it.</div>
  </div>
</div>

## /snip-gain — Token Savings

`/snip-gain` prints how many tokens snip has saved you, reported as **NET**: the input tokens it stripped out, minus the *induced cost* — the tokens spent re-reading anything snip had to spill (truncate and stash) when output ran over budget. NET is the only headline snip stands behind; gross alone overstates.

The report breaks NET down by optimizer (`read` / `search` / `command`) and by surface, and adds a rough dollar estimate.

```text
snip gain — NET token savings (estimated)

  gross saved :       44160 tok
  induced cost:           0 tok  (spilled-output re-reads)
  NET         :       44160 tok  ≈ $0.13

  by optimizer:
    command        3340 tok
    read          31280 tok
    search         9540 tok

  by surface:
    bash           3340 tok
    glob           2320 tok
    grep           7220 tok
    read          31280 tok
```

In this example nothing overflowed, so induced cost is `0` and NET equals gross. Once snip has to spill output that the model later re-reads, an `overflow` line appears in the breakdown and NET drops below gross — see [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}).

Right after install, before snip has optimized anything, the store is empty and you get a one-liner instead:

```text
snip gain — no optimizations recorded yet
```

The optional `--history` flag appears in the command's hint for a savings trend over time, but it is currently inert — today `/snip-gain` reports the running total either way.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Estimates, not your bill</div>
    <div class="callout__body">Token counts come from a fast <code>bytes/4</code>-class estimate, not an exact tokenizer, and the dollar figure uses a coarse per-model rate (mid tier ≈ $3 per million tokens by default). Treat the numbers as <code>~</code> directional, not billing-exact. See <a href="{{ '/docs/measuring-savings/' | relative_url }}">Measuring savings</a> for how NET is computed.</div>
  </div>
</div>

## /snip-status — Current State

`/snip-status` is the quick health check: the running version, whether the master switch is on, the enabled/disabled state of each optimizer, and the running NET total.

```text
snip 0.3.0
master: enabled
optimizers:
  read: enabled
  search: enabled
  command: enabled
net savings: 44160 tok (estimated, see `gain`)
```

If you have disabled the whole thing, `master:` reads `disabled`; if you have turned off a single surface through config, that optimizer's line reads `disabled` while the others stay `enabled`.

## /snip-config — Read and Change Settings

`/snip-config` is a small get/set/list/reset tool over snip's configuration. Settings are addressed by **dotted path** — a JSON path written with dots, like `overflow.max_tokens` or `optimizers.read.mode`. Configuration lives in one small JSON file in snip's data dir; you never edit it by hand.

**List everything** — dump the whole config as JSON (also the default when you pass no subcommand):

```text
/snip-config list
```

```json
{
  "master_enabled": true,
  "optimizers": {
    "read": { "mode": "soft" }
  },
  "overflow": {
    "max_tokens": 8000,
    "strategy": "middle"
  }
}
```

**Get one path** — read a single value (an unset path prints `(unset)`, which means it is falling back to its default):

```text
/snip-config get overflow.max_tokens
8000
```

**Set a path** — write a value; snip echoes the change back. An unknown or mistyped path is rejected rather than silently accepted:

```text
/snip-config set overflow.max_tokens 4000
set overflow.max_tokens = 4000
```

```text
/snip-config set optimzers.read.mode high
unknown config path: optimzers.read.mode
```

**Reset** — return every setting to its built-in default:

```text
/snip-config reset
config reset to defaults
```

There is no per-optimizer enable/disable command — you turn off a single surface through config, e.g. `/snip-config set optimizers.read.enabled false`. For the full list of keys, defaults, and allowed values, see [Configuration]({{ '/docs/configuration/' | relative_url }}).

## /snip-enable and /snip-disable — The Master Switch

These two flip the global on/off switch. It defaults to on, so out of the box everything is active.

```text
/snip-disable
snip disabled
```

```text
/snip-enable
snip enabled
```

When the master switch is off, every snip hook passes through unchanged — Read, Bash, Grep, and Glob all behave exactly as if snip were not installed, and you get the original, unoptimized tool output. The switch is the same setting as the `master_enabled` config key; toggling it here writes that key for you.

## /snip-update — Refresh the Binary

snip's optimizer is a prebuilt binary that tracks the plugin's version. On its own, snip re-checks for drift roughly once a day; `/snip-update` runs that check on demand.

```text
/snip-update
snip: version re-check triggered — if the plugin version changed, the matching binary is fetched in the background and is active next session.
```

It does not update anything synchronously. If — and only if — the plugin version has changed, the matching binary downloads in the background and takes effect in your **next** session. Nothing blocks; the current session keeps running.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Every hook exits 0</div>
    <div class="callout__body">No matter what snip is asked to do, its hooks always exit cleanly. If optimization cannot run — the binary is still downloading, the platform is unsupported, anything at all goes wrong — you simply get the original tool output. snip can never break Claude Code.</div>
  </div>
</div>

## That's the Whole Surface

These six commands are the entire user-facing command surface — `/snip-gain` and `/snip-status` to look, `/snip-config`, `/snip-enable`, `/snip-disable`, and `/snip-update` to act. Everything else snip does runs silently through hooks; there is nothing else for you to type.

## See Also

- [Configuration]({{ '/docs/configuration/' | relative_url }}) — the full key reference behind `/snip-config`.
- [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) — what NET means and how `/snip-gain` computes it.
