---
title: Quick start
description: Install snip, confirm it's active with /snip-status, and read your NET token savings with /snip-gain — a 5-minute first-run walkthrough.
badges:
  - { text: "Getting started", variant: accent }
  - { text: "~5 min", variant: neutral }
---

snip is a Claude Code plugin that compacts Read, Bash, Grep, and Glob output to save context tokens — the model gets the same signal, fewer tokens. This page takes you from install to your first savings report. Nothing to configure; the defaults are the intended setup.

## 1. Install

Run these two slash-commands in Claude Code — this is the only install path:

```text
/plugin marketplace add snip-ai/snip
/plugin install snip@snip
```

The first command registers the marketplace; the second installs the plugin, which wires up snip's hooks and slash-commands. The plugin itself ships tiny — the optimizer binary is downloaded lazily on first run, not bundled.

## 2. Start a fresh session

After installing, start a new Claude Code session. On session start, snip kicks off a detached background bootstrap: it downloads the prebuilt binary for your platform, verifies its checksum, and installs it under your OS data dir — never in your source files.

That download runs detached, so it never blocks you. The catch: snip is **not** active during this first session. Every tool call passes through unoptimized while the binary lands. snip is active from the **next** session onward.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">First session passes through</div>
    <div class="callout__body">If <code>/snip-status</code> can't find the binary yet, give the download a moment and start a fresh session. On any unsupported platform the hooks simply pass through — nothing breaks.</div>
  </div>
</div>

## 3. Confirm it's active

In your next session, run `/snip-status`. It prints the version, the master switch state, the per-optimizer state for `read` / `search` / `command`, and a one-line NET savings figure:

```text
snip 0.3.0
master: enabled
optimizers:
  read: enabled
  search: enabled
  command: enabled
net savings: 0 tok (estimated, see `gain`)
```

`master: enabled` with all three optimizers enabled means snip is on and optimizing. (`search` covers Grep and Glob; `command` covers Bash.) If you just started your second session, `net savings` may still be `0` — it climbs as you use Claude Code.

## 4. Just use Claude Code normally

There is nothing else to set up. As you work, snip optimizes the four token-heavy surfaces automatically:

| Surface | Hook | What snip does |
|---|---|---|
| Read | `PostToolUse` | strips comments; collapses code in higher modes (the `read` optimizer) |
| Grep / Glob | `PostToolUse` | groups by directory, dedupes, and truncates results (`search`) |
| Bash | `PreToolUse` | runs and compacts recognized command output (`command`) |

The savings are density-dependent — roughly `30–70%` per code read, and a structural rewrite of `find`/Grep output reduces it `~80%` gross. Your Edits keep applying to the real file the whole time; snip maps the compacted text the model saw back to the real bytes for you, automatically.

## 5. Check your savings

Run `/snip-gain` to see what snip has saved, reported as **NET** — input saved minus the induced re-read cost (the tokens spent re-reading anything snip had to spill):

```text
snip gain — NET token savings (estimated)

  gross saved :        1750 tok
  induced cost:           0 tok  (spilled-output re-reads)
  NET         :        1750 tok  ≈ $0.01

  by optimizer:
    read              1200 tok
    search             550 tok

  by surface:
    grep               550 tok
    read              1200 tok
```

If nothing has been recorded yet you'll see `snip gain — no optimizations recorded yet` — do a few reads and searches first. The NET figure is the number snip stands behind; gross alone overstates the win. Note that all counts are a fast `bytes/4`-class estimate, not an exact tokenizer, so treat them as directional `±` ranges, not billing-exact. For how NET is computed and how to read the report, see [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}).

## Common First Tweaks

You don't need any of these to get value — the defaults work. But two are worth knowing.

**Turn up Read compaction.** Read runs in `soft` mode by default (strip comments only, byte-identical). Bump it to `medium` to also collapse code for more savings:

```text
/snip-config set optimizers.read.mode medium
```

The change is stored in a small config file in the data dir. The third mode is `high` (maximal collapse). See [Read]({{ '/docs/read/' | relative_url }}) for what each mode does.

**Turn snip off and on.** The master switch flips every surface at once. While off, all hooks pass through unchanged:

```text
/snip-disable
/snip-enable
```

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">snip can't break Claude Code</div>
    <div class="callout__body">Hooks always exit 0 — on any error the original tool output is returned unchanged. Your Edits keep working, and zero markdown is injected into the model's context: snip compacts the tool output, it never adds prose.</div>
  </div>
</div>

## Next

- [Slash-commands]({{ '/docs/slash-commands/' | relative_url }}) — the full reference for the six `/snip-*` commands.
- [Configuration]({{ '/docs/configuration/' | relative_url }}) — every config key, its default, and the dotted-path system.
- [Read]({{ '/docs/read/' | relative_url }}) — how the `read` optimizer works and what each mode does.
