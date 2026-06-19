---
title: Measuring savings
description: Read your snip savings honestly — what NET means, how to read /snip-gain and /snip-status, and why every token figure is an estimate.
badges:
  - { text: "How it works", variant: accent }
  - { text: "NET-honest", variant: success, dot: true }
---

snip exists to shrink the tool output that fills your context window — but a number that only counts the shrinking is a half-truth. This page teaches you to read your own savings the way snip reports them: as a **NET** figure that subtracts the cost of any work the compaction induced. Mechanism first, then how to read it on screen.

## NET, Defined Precisely

When snip compacts a Read, Bash, Grep, or Glob output, it removes some input tokens. That removal is the **gross** saving — how much smaller the output got.

But snip never throws content away. When an output is too big even after compaction, snip keeps a bounded view and **spills** the rest to a recoverable session file, leaving a one-line breadcrumb (see [Recoverable overflow]({{ '/docs/overflow/' | relative_url }})). If the model later reads that spill file, that re-read costs tokens. That cost is the **induced cost**.

NET is the difference:

```text
NET = gross saved − induced cost
```

Where induced cost is the tokens spent re-reading any spilled output. A worked example:

```text
snip compacts a Bash output:  100 tok → 40 tok   → gross saved 60 tok
the model later reads a spill: re-read costs        → induced cost 10 tok

NET = 60 − 10 = 50 tok
```

snip reports NET, not gross, because gross alone overstates the win. Over-compacting can push the model to recover spilled content, and that recovery is real token spend. NET counts the catch as well as the win — it is the figure snip stands behind. Net-token honesty is the wedge: no competitor publishes it.

Induced cost is only counted when a re-read **actually happens** — when the model reads one of snip's own spill files. It is not a modeled penalty or a worst-case estimate. If nothing gets re-read, induced cost is zero and NET equals gross.

## Reading the Numbers

Two slash-commands surface your savings.

### `/snip-status` — the quick glance

`/snip-status` is the one-line check: version, master switch, each optimizer's state, and a single NET figure that points you at `gain` for detail.

```text
snip 0.3.0
master: enabled
optimizers:
  read: enabled
  search: enabled
  command: enabled
net savings: 18452 tok (estimated, see `gain`)
```

### `/snip-gain` — the full report

`/snip-gain` is the detail: gross saved, induced cost (labeled as spilled-output re-reads), NET in tokens with a rough dollar estimate, then a breakdown of NET per optimizer and per surface. The command also advertises a `--history` flag for a savings trend, but it is currently inert — `/snip-gain` reports the running total either way.

```text
snip gain — NET token savings (estimated)

  gross saved : 19130 tok
  induced cost:   678 tok  (spilled-output re-reads)
  NET         : 18452 tok  ≈ $0.06

  by optimizer:
    command           7421 tok
    overflow          -678 tok
    read              6890 tok
    search            4819 tok

  by surface:
    bash              7421 tok
    grep              4819 tok
    read              6212 tok
```

The `overflow` line in the per-optimizer block is the induced cost — negative because it is subtracted, so the four rows sum to NET. A spilled re-read comes back through the Read tool, so snip also books that cost against the `read` *surface*: that is why the read line reads `6890` by optimizer but `6212` by surface — the same 678-token re-read. The per-surface block tells you where snip is actually pulling its weight for your workload.

Before anything has been recorded, `/snip-gain` simply says so:

```text
snip gain — no optimizations recorded yet
```

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Your history is local</div>
    <div class="callout__body">Savings are recorded per machine in snip's data dir. There is no aggregation across machines, and removing that directory resets your history.</div>
  </div>
</div>

## The Estimate Caveat — State It Plainly

Every token count here is an **estimate**, never an exact tokenizer count. snip approximates tokens with a fast `bytes/4`-class heuristic — roughly four bytes per token — and ships no exact tokenizer on purpose. The common one is OpenAI's, which is wrong for Claude, and there is no fast offline Anthropic tokenizer.

So the figures are **directionally honest, not billing-exact**. Read them this way:

- Treat percentages as **±**, not to the digit. Hedge with `~`.
- Expect approximate numbers — good enough to see whether snip is helping and which surfaces help most, not good enough to quote to the cent.
- Watch the **trend** more than any single absolute number.

### The Dollar Estimate

The `≈ $` figure in `gain` is just as rough. snip multiplies your estimated NET tokens by a per-model input rate, picked by the `model` config key. If you have not set a model, it falls through to a mid-tier rate of about **$3.00 per million tokens**.

```json
{ "model": "opus" }
```

| `model` contains | Rate (per million input tokens) |
|---|---|
| `opus` | ≈ $15.00 |
| `haiku` | ≈ $0.80 |
| anything else / unset (default) | ≈ $3.00 |

The rate only changes the dollar line — it never affects the token counts. Set it with `/snip-config set model <name>`; see [Configuration]({{ '/docs/configuration/' | relative_url }}).

## Gross Per-Surface Reference

The figures below are **gross** per-surface reductions, measured on a fixed benchmark corpus before any overflow or spill cap. They are useful for a sense of scale per surface — but they are **not** the NET headline. Your actual NET is lower than these, because NET subtracts any induced re-read cost.

| Surface | Gross reduction (estimated) | Notes |
|---|---|---|
| Read | ~8% to ~46% | Density-dependent: near-pure data tables yield ~8% (little to strip); comment-rich logic reaches ~46% in `high` mode. |
| Grep / Glob | ~78% | Structural rewrite — group, dedupe, truncate. |
| Bash — `find` | ~80% | Tree output collapsed. |
| Bash — `ls` | ~39% | Listing compacted. |

Read savings are never a flat percentage — they depend on how much there is to strip (see [Read]({{ '/docs/read/' | relative_url }})). Don't expect any one surface figure to match your `gain` output; `gain` reports NET across everything, after the spill cap.

<div class="callout callout--warning">
  <span class="callout__glyph" aria-hidden="true">!</span>
  <div>
    <div class="callout__label">Gross is not NET</div>
    <div class="callout__body">If you quote a per-surface number, say it is <strong>gross</strong>. The honest headline is the NET figure that <code>/snip-gain</code> reports — never higher than gross, and lower whenever a spill is re-read, because it counts that cost.</div>
  </div>
</div>

## Measurement Never Slows a Hook

You never wait on snip's bookkeeping. The moment a hook finishes compacting a tool's output, it hands you the result and returns — the savings record is written **after the fact, off the fast path**, by a separate background process that snip launches and detaches. Recording is best-effort: if a write fails, your output already went through, so nothing breaks and nothing blocks.

The practical consequence: measurement is honest but not guaranteed complete. A dropped write can let your saved figure under-count slightly. That is the deliberate trade — the fast path stays under its budget, and the savings log never gets in the model's way.

## See Also

- [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) — where induced cost comes from: rewrite first, then spill, then count the re-read.
- [Read]({{ '/docs/read/' | relative_url }}) — why Read savings are density-dependent across `soft` / `medium` / `high`.
- [Configuration]({{ '/docs/configuration/' | relative_url }}) — set the `model` key and the overflow budget that governs spilling.
