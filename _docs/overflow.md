---
title: Recoverable overflow
description: How snip caps an over-budget tool output, spills the full version to a session file, and counts any re-read against its NET savings.
badges:
  - { text: "How it works", variant: accent }
  - { text: "recoverable", variant: success, dot: true }
---

snip compacts tool output before it reaches the model — but compaction alone can't guarantee a result fits. A 50k-token file might still be ~18k tokens after stripping comments. **Recoverable overflow** is the last stage that handles what's left: instead of bluntly chopping the tail off and throwing data away, snip caps the shown view, *spills* the full compacted output to a file, and leaves a one-line pointer the model reads only if it actually needs the rest.

This page explains the mechanism, the strategies that decide what stays visible, where spills live, and how a re-read is paid for in the NET figure.

## The Problem With Plain Truncation

Plain truncation is lossy and silent. You set a budget, the output blows past it, and the overflow is gone — if the model needed a line below the cut, it can't get it back without re-running the whole command. Worse, the model doesn't always know what it's missing.

snip's answer is to make truncation *recoverable*. Nothing is discarded; the trimmed-away part is parked on disk, and the model is told exactly where it lives.

## How Recoverable Overflow Works

Overflow runs *after* an optimizer has already rewritten the output (stripped comments, grouped Grep hits, compacted Bash). It checks the rewritten body against a token budget — `overflow.max_tokens` — and behaves in one of two ways:

1. **Within budget** — the body is returned completely unchanged. No cap, no spill, no disk I/O. This is the common case.
2. **Over budget** — snip does three things:
   - **Cap.** Trim the shown view to the budget, replacing the removed lines with a single marker, `… (N lines elided)`. Trimming is always whole-line, never mid-line.
   - **Spill.** Write the *full* rewritten output to a session file under the data dir.
   - **Breadcrumb.** Append one plain-text line to the shown output, naming the spill path and telling the model to read it only if the capped view isn't enough.

The breadcrumb is plain text in the tool output — never markdown injected into your context. snip compacts the output; it does not add prose to the model's prompt.

Here is what a capped view's breadcrumb looks like:

```text
… (412 lines elided)

[snip: output truncated ~8000/18000 tok — full optimized output:
…/session-cache/<session>/spill-read-9f3c1a2b7d4e0f55.txt.
Read this file ONLY if you need what's above.]
```

The `~8000/18000` reads as "kept about 8000 of an estimated 18000 tokens." Recovery is just a normal Read of that path — there is no special command to learn. The spill *is* the full optimized output.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Overflow stacks after compaction</div>
    <div class="callout__body">A 50k-token raw read might compact to ~18k, then cap to ~8k shown plus a spill. Overflow is the safety net under compaction, not a replacement for it.</div>
  </div>
</div>

## Cap Strategies

`overflow.strategy` decides *which part* of an over-budget output stays visible. All strategies guarantee at least one line survives, even with a tiny budget.

| Strategy | Keeps | Use when |
|---|---|---|
| `head` | The start; drops the tail | The opening matters most |
| `tail` | The end; drops the head | The latest lines matter most |
| `middle` *(default)* | Both ends; elides the middle | You want the lead and the trailing summary |
| `relevance_first` | Error/failure lines first, then falls back to `middle` | Failures are buried in noise |

The default, `middle`, splits the kept budget with **`overflow.head_frac`** (default `0.6`): about 60% goes to the head, 40% to the tail. The head bias exists because error messages and signatures usually lead.

`relevance_first` scans for lines that *look* relevant — those containing, case-insensitively, any of `error`, `fail`, `panic`, `exception`, or `warning` — and keeps those first. If nothing matches, it quietly behaves like `middle`. It only knows those five markers, so a domain-specific failure phrased without them won't be surfaced.

A worked example of `relevance_first` on a noisy log with a small budget:

```text
input:   noise one / noise two / error boom / noise three
shown:   error boom
         … (3 lines elided)
```

## Where Spills Live

Spills are written into the **session cache** under snip's data dir — the same OS-specific root where its binary and config live. Each spill is one file; identical re-overflowing content reuses the same file (the name carries a content fingerprint), so a loop doesn't pile up duplicates.

The cache is deliberately small and self-cleaning:

- **Per-session cap:** at most about **64** spill files are kept per session; past that, the oldest are evicted. Eviction is safe — the full output can always be re-derived by re-running the command.
- **Cleared at `PreCompact`:** when Claude Code compacts the conversation, snip removes that session's entire cache — dedupe state and all spills.
- **Pruned after ~7 days:** orphaned session caches older than about a week are removed on any `PreCompact`.

<div class="callout callout--warning">
  <span class="callout__glyph" aria-hidden="true">!</span>
  <div>
    <div class="callout__label">Spills are ephemeral</div>
    <div class="callout__body">A spill path is session-scoped and may be evicted, cleared at <code>PreCompact</code>, or pruned after about 7 days. A breadcrumb path printed long ago can stop resolving — re-run the command to regenerate it. If the spill write itself fails, the view is still capped but the breadcrumb says <code>full output unavailable (spill failed)</code>, and that remainder is unrecoverable until you re-run.</div>
  </div>
</div>

## Configuration

Overflow is tuned through on-disk config — set values with `/snip-config set <path> <value>`.

| Path | Default | Type | Meaning |
|---|---|---|---|
| `overflow.max_tokens` | `8000` | int | Token budget; above it, the view is capped and the rest spilled |
| `overflow.strategy` | `middle` | `head` \| `tail` \| `middle` \| `relevance_first` | Which part of an over-budget view to keep |
| `overflow.head_frac` | `0.6` | 0–1 | For `middle`, the fraction of the kept budget biased to the head |
| `optimizers.<name>.overflow` | unset → global | object | Per-optimizer override of the whole overflow block |

The `8000` default applies to Read, Grep, and Glob. The Bash (`command`) surface runs leaner — it effectively uses a **6000**-token budget when you haven't set an override; `strategy` and `head_frac` stay at their defaults there.

To raise the global budget, or to give one surface its own:

```json
{
  "overflow": { "max_tokens": 8000, "strategy": "middle", "head_frac": 0.6 },
  "optimizers": {
    "search": { "overflow": { "max_tokens": 4000, "strategy": "head" } }
  }
}
```

A per-optimizer `overflow` object replaces the global block for that optimizer. See [Configuration]({{ '/docs/configuration/' | relative_url }}) for the full key list and precedence rules.

## Why Re-Reads Count Against NET

This is the honesty point. snip's headline figure is **NET** — input tokens saved minus *induced* cost, where induced cost is the tokens spent recovering output snip trimmed. A spill re-read is exactly that induced cost.

When the model Reads a spill file, snip recognizes it (the path carries the session-cache and spill markers) and records the re-read's estimated token count as an induced cost. `/snip-gain` then subtracts it: **NET = gross saved − induced cost**, with the induced line labeled *spilled-output re-reads*. So a spill is "free" only until the model actually pays to recover it — and snip charges itself for that payment rather than pretending the trim was costless.

```text
gross saved :   8,200 tok
induced cost:   1,100 tok  (spilled-output re-reads)
NET         :   7,100 tok  ≈ $0.02
```

Token counts here are a fast `bytes/4`-class estimate, not an exact tokenizer — the budgets and the `~max/est` numbers in a breadcrumb are directionally honest, not billing-exact. Treat them as ± ranges. See [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) for how the NET ledger is built and read.

## See Also

- [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) — how NET subtracts induced spill re-reads from gross savings.
- [Configuration]({{ '/docs/configuration/' | relative_url }}) — every overflow key, per-optimizer overrides, and config precedence.
