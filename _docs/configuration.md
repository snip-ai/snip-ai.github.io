---
title: Configuration
description: How to configure snip — the /snip-config command, the layer model and precedence, the full config-key reference, project config, and secret-safe mode.
badges:
  - { text: "Reference", variant: accent }
  - { text: "no regex · no scripting", variant: dark }
---

snip keeps one small JSON file in its data dir and reads it once per hook. You almost never edit it by hand — you change it with `/snip-config`, which addresses settings by dotted path (`optimizers.read.mode`, `overflow.max_tokens`). This page is the complete reference: how config is layered, every key and its default, the opt-in project config, and the trust model around it.

## Changing Config: `/snip-config`

`/snip-config` is a small get/set/list/reset tool over the config file. It takes a dotted path and, for `set`, a value.

```text
/snip-config list                                    # print the whole config as JSON
/snip-config get optimizers.read.mode                # print one value, or (unset)
/snip-config set optimizers.read.mode high           # write one value
/snip-config set overflow.max_tokens 4000            # numbers parse as numbers
/snip-config set optimizers.command.rules.git false  # booleans parse as booleans
/snip-config reset                                   # restore built-in defaults
```

A dotted path is just nested JSON keys joined by dots: `optimizers.read.mode` targets `{ "optimizers": { "read": { "mode": … } } }`. `set` creates the intermediate objects for you, parses the value (boolean, then integer, then float, else string), validates that the result still deserializes, and writes the file atomically. A typo'd or unknown path is rejected with `unknown config path` rather than silently dropped — so a `set` that returns without error actually took effect.

The master switch has its own shortcuts: `/snip-enable` and `/snip-disable` are exactly `set master_enabled true|false`. See [Slash-commands]({{ '/docs/slash-commands/' | relative_url }}) for the full command list.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">A bad hand-edit fails silently</div>
    <div class="callout__body">Config loading never errors — a missing or malformed config file falls back to defaults. If you hand-edit the JSON and break it, your settings simply don't apply, with no warning. Prefer <code>/snip-config set</code>, which validates before saving.</div>
  </div>
</div>

## Where Config Lives

The user config file is `config.json` inside snip's OS data dir — the same directory the binary and all snip state live in:

| OS | Data dir |
|---|---|
| macOS | `~/Library/Application Support/snip` |
| Windows | `%APPDATA%\snip` (i.e. `…\AppData\Roaming\snip`) |
| Linux | `$XDG_DATA_HOME/snip` (default `~/.local/share/snip`) |

`SNIP_HOME` overrides the data dir wholesale. See [Installation]({{ '/docs/installation/' | relative_url }}) for the full path story. snip writes only inside this dir — config, the stats database, the session cache, the overflow spills. It never touches your source files.

## The Layer Model

Config is resolved from four layers, lowest to highest precedence — each later layer overrides the earlier ones:

1. **Built-in defaults** — baked into the binary. Out of the box everything is on.
2. **Your user config** — the `config.json` above, in the data dir. This is what `/snip-config` writes.
3. **Project config** — an opt-in, repo-local `.snip/config.json`. Off by default and trust-gated; you turn it on with `allow_project_config` (see below).
4. **Environment overrides** — a few specific env vars take effect for a single run without touching the config file: `SNIP_ENABLED` forces the master switch (`0` / `false` / `no` / `off` turns snip off, anything else on), `SNIP_CONFIG_PATH` points snip at a different config file, and `SNIP_HOME` relocates the whole data dir. There is no general per-key env override.

Every field has a default, so a config file only needs to carry the keys you actually changed; everything else falls back. A missing or malformed layer is skipped, never fatal.

## Config-Key Reference

Defaults shown are the built-in values. `<name>` in a path is an optimizer name — `read`, `command`, or `search`.

| Path | Default | Meaning |
|---|---|---|
| `master_enabled` | `true` | Global on/off. When `false`, all hooks pass tool output through unchanged. Same as `/snip-enable` / `/snip-disable`. |
| `optimizers.<name>.enabled` | `true` | Per-optimizer on/off. Effective state is `master_enabled` **and** this. |
| `optimizers.read.mode` | `soft` | Read compaction strength: `soft` (comments only, byte-identical), `medium` (+ collapse code), `high` (+ maximal collapse). |
| `optimizers.<name>.dedupe` | `true` | Collapse identical repeat results within a session to a short notice. |
| `optimizers.<name>.rules.<key>` | `true` | Toggle one recognized command or family on the Bash surface, e.g. `optimizers.command.rules.git`. Set `false` to pass it through. |
| `optimizers.<name>.autodetect` | unset → global | Per-optimizer override of the global `autodetect` block (same shape). |
| `optimizers.<name>.overflow` | unset → global | Per-optimizer override of the global `overflow` budget (same shape). |
| `overflow.max_tokens` | `8000` | Token budget before an over-budget view is capped and spilled. The Bash surface defaults to `6000`. |
| `overflow.strategy` | `middle` | Which part of an over-budget view to keep: `head`, `tail`, `middle`, `relevance_first`. |
| `overflow.head_frac` | `0.6` | For `middle`, the fraction of the kept budget biased toward the head (0–1). |
| `autodetect.enabled` | `true` | Auto-detect and compact the format of unrecognized Bash output. |
| `autodetect.json` | `true` | Minify / tabularize detected JSON. |
| `autodetect.table` | `true` | Collapse detected tables. |
| `autodetect.log` | `true` | Fold repetitive detected logs. |
| `autodetect.min_lines` | `20` | Only auto-detect when output is at least this many lines. |
| `secret_safe` | `false` | Mask secrets before any lossy transform or spill (see below). |
| `allow_project_config` | `false` | Opt in to reading a repo-local `.snip/config.json` (see below). |
| `model` | unset | Model name used only for the dollar estimate in `/snip-gain` (mid tier ≈ $3.00/Mtok; `opus` ≈ $15; `haiku` ≈ $0.80). |
| `specs` | `[]` | User-defined optimizer specs (advanced; see Custom specs). |

Token budgets above are measured with a fast `bytes/4`-class estimate, not an exact tokenizer — so they are directionally honest, not billing-exact.

### Common vs Advanced

Most users only ever touch three things:

- **Read mode** — `optimizers.read.mode`. Bump it to `medium` or `high` for denser compaction. See [Read]({{ '/docs/read/' | relative_url }}).
- **Enabling / disabling optimizers** — `master_enabled` (the whole tool) or `optimizers.<name>.enabled` (one surface).
- **Overflow budget** — `overflow.max_tokens` if you want a tighter or looser cap before snip spills.

The rest — `specs`, the per-optimizer `autodetect` / `overflow` / `rules` overrides — are advanced. Leave them at their defaults unless you have a specific surface behaving in a way you want to retune.

## Example Config

A realistic file that bumps Read to `high`, turns off the search optimizer, drops git compaction on Bash, and tightens the overflow budget. Everything not listed stays at its default:

```json
{
  "optimizers": {
    "read": { "mode": "high" },
    "search": { "enabled": false },
    "command": { "rules": { "git": false } }
  },
  "overflow": {
    "max_tokens": 4000,
    "strategy": "relevance_first"
  },
  "secret_safe": true
}
```

`relevance_first` keeps error- and failure-looking lines first when a view overflows; `middle` (the default) keeps both ends. For the full mechanics of how capping and spilling work, see [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}).

## Project Config

A repository can ship its own `.snip/config.json` at its root to tune snip inside that repo. This layer is **off by default** — snip ignores `.snip/config.json` unless you set `allow_project_config: true` in your own user config first. You opt in; the repo cannot opt itself in.

The point is per-repo tuning without per-machine setup: a repo can opt itself out of snip entirely (`master_enabled: false` inside its `.snip/config.json`), adjust per-optimizer settings, change the overflow budget, or append its own specs.

### The Trust Model

Because a project file ships with code you may not control, it can tune optimization but can never weaken your safety floor:

- `master_enabled` is **AND'd** — a repo can turn snip off for itself, but can't force snip on against your global off.
- `secret_safe` is **OR'd** — a repo can strengthen redaction, never disable it.
- `allow_project_config` is not project-overridable — a repo can't deepen its own loading.
- `optimizers` merge per name, project `specs` append to yours, and other keys (`overflow`, `autodetect`, `model`) are straight overrides.

A malformed project file is simply ignored — it can never downgrade your settings. And because specs are a closed, declarative vocabulary (no regex, no scripting), an untrusted repo's config carries no code-execution risk.

## Secret-Safe Mode

`secret_safe` (default `false`) masks secret-shaped lines before any lossy transform or spill. It's a safety floor, not a feature you toggle per task: once on, the project layer can only make it stricter, never looser — so a teammate's `.snip/config.json` can't weaken your redaction. Turn it on if your tool output may carry tokens or keys you don't want written to a spill file.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">No in-band markers, no scripting, no inflation</div>
    <div class="callout__body">snip never injects markdown into the model's context — it compacts the tool <em>output</em>, not by adding prose. Specs are declarative data with no regex and no scripting. And a no-inflation guard means snip never emits a view larger than the original; if a transform wouldn't save anything, the original output is left untouched.</div>
  </div>
</div>

## Custom Specs

The `specs` array holds user-defined optimizer specs — declarative pipelines that bind to a surface and transform matching output. They're advanced and have their own reference. See [Custom specs & transforms]({{ '/docs/specs/' | relative_url }}) for the spec shape, surfaces, and transform vocabulary.

## See Also

- [Slash-commands]({{ '/docs/slash-commands/' | relative_url }}) — `/snip-config`, `/snip-enable`, `/snip-disable`, and the rest.
- [Custom specs & transforms]({{ '/docs/specs/' | relative_url }}) — the `specs` array in full.
- [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) — how `overflow.max_tokens`, `strategy`, and `head_frac` shape what gets capped and spilled.
