---
title: Read
description: How snip's flagship Read optimizer strips comments and collapses code across 29 languages to shrink Reads while keeping your Edits working.
badges:
  - { text: "Surface", variant: accent }
  - { text: "29 languages", variant: dark }
  - { text: "Edit-safe", variant: success, dot: true }
---

The Read optimizer is snip's flagship. When the model Reads a source file, snip parses it with tree-sitter — a real language grammar, not find-and-replace — strips the comments, and (in higher modes) collapses code, so the Read costs fewer tokens. The model still gets the same code signal, and your Edits keep applying to the real file. Zero markdown is injected into the model's context — snip compacts the tool *output*, it does not add prose.

This page covers the three modes, how to switch them, why Edits stay safe, and the smaller safety nets around Write and repeat reads.

## How It Works

snip runs on the Read surface (the `PostToolUse` hook) entirely in-process, on the path that blocks the model. Because it parses the real syntax tree, a `//` inside a string literal is never mistaken for a comment. It compacts the body and prepends one short marker line describing what it did — language, mode, and token count before and after.

A typical marker looks like this:

```text
[snip: read | rust | soft | 1429->1059 tok (-26%)]
```

snip only rewrites the Read when the result saves at least ~5% — enough to keep that marker line net-positive. If there is nothing worth stripping, you get the original output unchanged.

## Modes

Compaction strength is set by `optimizers.read.mode`, which defaults to `soft`. The modes are a ladder: each one does everything the previous does, then more.

| Mode | What it does | Safety | Representative savings (gross) |
|---|---|---|---|
| `soft` (default) | Strips comments and docstrings only; every remaining code byte is identical to the file | Byte-identical — safest | ~8% (near-pure data) to ~30% (comment-rich logic) |
| `medium` | Also normalizes whitespace and collapses single-statement blocks onto their header line | Edit-safe via an origin map | ~8% to ~35% |
| `high` | Also collapses each outermost code block onto its header line — roughly one function per line | Edit-safe via an origin map | ~8% to ~46% |

The savings column shows **gross** reductions on snip's fixed benchmark corpus — how much smaller the tool output got, before any overflow spill. They are density-dependent, not a promise; see [About The Numbers](#about-the-numbers) below.

Soft changes nothing but comments, so any non-comment text you copy out of the Read still exists, character-for-character, in the file. Medium and high additionally rewrite layout — `if (x) {` on three lines becomes one — but snip keeps a byte-for-byte map from the collapsed view back to the source (the origin map), so the squished text still resolves to real file bytes.

The code-collapse in medium and high only applies to brace-style languages where flattening is safe (Rust, C, C++, Java, C#, CSS, Swift, Dart, R, Zig, Julia, Objective-C). Python uses an indent-aware single-statement collapse, and other languages get only a gentler whitespace pass. See [Languages]({{ '/docs/languages/' | relative_url }}) for the full list.

### Changing The Mode

Use `/snip-config set` with the dotted path:

```text
/snip-config set optimizers.read.mode high
```

Read the current value with `/snip-config get optimizers.read.mode`, or reset with `/snip-config reset optimizers.read.mode`. The setting takes effect on the next Read.

## About The Numbers

Read savings are density-dependent — there is no single percentage. The published range is **~30–70% per code read**, but that depends entirely on how comment-heavy the file is. A near-pure data table has almost nothing to strip; comment-rich logic shrinks a lot.

The concrete figures from snip's fixed benchmark corpus are **gross** reductions (how much smaller the tool output got, before any overflow spill): roughly **~8%** on a near-pure data file up to **~46%** on comment-rich logic in `high` mode. The benchmark does *not* show 70% — that upper bound reflects unusually comment-dense files, not the committed corpus.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Gross is not the headline</div>
    <div class="callout__body">The benchmark percentages above are <strong>gross</strong>. The number snip stands behind is <strong>NET</strong> — input saved minus the cost of re-reading anything snip had to spill. NET is never higher than gross, and lower whenever snip has to spill output the model re-reads. See <a href="{{ '/docs/measuring-savings/' | relative_url }}">Measuring savings</a> for how that figure is computed.</div>
  </div>
</div>

All counts use a fast `bytes/4`-class estimate, not an exact tokenizer, so every percentage is directional, not billing-exact. Treat them as ± and hedge accordingly.

<div class="callout callout--warning">
  <span class="callout__glyph" aria-hidden="true">!</span>
  <div>
    <div class="callout__label">A pure data file barely shrinks</div>
    <div class="callout__body">If a file is mostly data — a long config table, generated constants — there are few comments to strip and little structure to collapse, so even <code>high</code> mode may save only ~8%. That is expected: snip rewrites only when it actually helps, and passes the file through otherwise.</div>
  </div>
</div>

## Edit-Safety

Compaction is only usable because your Edits keep working. The model edits against the compacted view it saw; snip maps that view back to the real bytes automatically through the Edit hook (a `PreToolUse` hook on Edit). You never run a command for this.

- In `soft` mode the code is byte-identical, so an Edit's quoted text matches the file verbatim — nothing to map.
- In `medium` and `high`, snip uses the origin map to translate the snippet you copied from the collapsed view back to the exact source bytes (with a retry for line-ending differences, since the model types `LF`).

snip is conservative by design: if it cannot confidently locate the region, it refuses rather than guess, and the Edit simply fails with a prompt to re-Read — it never corrupts your code. In practice, Edits just work.

## Write-Guard

There is one dangerous case after a compacted Read: the model tries to Write the file back using the stripped view it saw, which would silently delete the original comments. snip's Write-guard catches this — it asks for confirmation only when the content being written is essentially the compacted view and would drop comment lines the file still has. Genuine rewrites and new files pass straight through.

## Dedupe

If you Read the exact same file content twice in one session, the second Read is replaced with a one-line notice instead of resending the whole file:

```text
[snip: dedupe — config.yml is unchanged since your earlier Read this session;
full view (~420 tok) omitted. Re-Read with an offset or limit to bypass.]
```

This is on by default (`optimizers.read.dedupe`), skipped for windowed reads that use an offset or limit, and cleared at `PreCompact` — the session reset that also clears overflow spills, so a re-Read after a compaction shows the full view again.

## Large Files

Files of about 1 MB and up are skipped — read normally, unoptimized — to keep the hot path fast. The cap exists to avoid spending parse time on generated or minified blobs that would blow the latency budget.

## See Also

- [Configuration]({{ '/docs/configuration/' | relative_url }}) — `optimizers.read.mode`, `optimizers.read.dedupe`, and the full key reference.
- [Languages]({{ '/docs/languages/' | relative_url }}) — the 29 supported languages and how medium/high collapse differs across them.
- [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) — NET vs gross, and what `/snip-gain` reports.
