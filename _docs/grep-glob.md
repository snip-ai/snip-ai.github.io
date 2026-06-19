---
title: Grep & Glob
description: How snip's search optimizer compacts Claude Code's Grep and Glob output — grouping matches by file and directory, deduping, and truncating to save context tokens.
badges:
  - { text: "Surface", variant: accent }
  - { text: "search optimizer", variant: dark }
---

snip hooks two of Claude Code's four token-heavy surfaces here: **Grep** and **Glob**. Both run through the same **search optimizer**, which rewrites the *result list* after the search finishes — grouping matches by file and directory, deduping repeats, and truncating overlong runs. It changes only how results are displayed, never what you searched for. On the benchmark corpus this is the heaviest reduction of any surface.

## How It Works

A *surface* is one Claude Code tool snip plugs into; a *hook* is the script Claude Code runs automatically when that tool is used. Grep and Glob are both `PostToolUse` surfaces — snip runs *after* the search executes and rewrites its output before the model sees it.

The search optimizer is declarative: a fixed pipeline of structural transforms, no regex and no scripting. It runs three steps in order:

- **Dedupe** — collapses runs of identical consecutive lines into `<line> (×N)`.
- **Group** — collapses a repeated path or directory prefix into one `key:` header with its members indented beneath. Grouping by directory is automatic; you do not configure it.
- **Truncate** — keeps the first and last records of a long run and elides the middle.

Grouping only fires on runs of two or more lines — a lone match stays verbatim, since putting a header over a single line would only make it bigger. snip then prepends a one-line stats header like `[snip: search | 312→74 lines, ...]` and applies a no-inflation guard: if the rewrite (header included) is not smaller than the original, snip throws its work away and passes the original through unchanged. It never emits a view larger than what it received.

### Grep: Group By File Or Directory

Grep returns either content matches (`path:line:text`) or a bare list of matching filenames. snip detects which and groups accordingly — content matches by file path, filename lists by directory. A banner line (e.g. `Found 3 files`) passes through untouched.

```text
# Before — content matches, full path repeated on every line
app/api/users.py:96:    def record_login(self):
app/api/users.py:151:       self.tracker.touch()
app/api/users.py:164:       return None
app/api/orders.py:34:       def total(self):
lib/cache.py:66:            def evict(key):

# After — grouped under one header per file
[snip: search | 5→6 lines, ... tok]
app/api/users.py:
  96:    def record_login(self):
  151:       self.tracker.touch()
  164:       return None
app/api/orders.py:34:       def total(self):
lib/cache.py:66:            def evict(key):
```

The two `users.py` matches collapse under one path header; the lone `orders.py` and `cache.py` lines stay verbatim. Grouping is **consecutive-only** — it never reorders results, so interleaved matches only collapse where they already sit together. The path split is even safe on a Windows `C:` drive letter: it splits at the colon before the line number, not the drive colon.

### Glob: Collapse Into A Per-Directory View

Glob returns a flat list of file paths. snip folds them into a per-directory view, printing each directory once as a header with its files indented beneath.

```text
# Before
app/api/users.py
app/api/orders.py
app/api/billing.py
lib/cache.py

# After
[snip: search | 4→5 lines, ... tok]
app/api:
  users.py
  orders.py
  billing.py
lib/cache.py
```

Because grouping is consecutive-only, this is safe on Glob's mtime-sorted output — snip never resorts your results.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Why a sparse result set sees little benefit</div>
    <div class="callout__body">Grouping needs at least two consecutive lines sharing a prefix. A scattered result set where no file or directory repeats has nothing to collapse, so snip's no-inflation guard simply passes it through unchanged. The big wins come from dense, repetitive result lists.</div>
  </div>
</div>

## What You'll Save

On the committed benchmark a Grep result set compacts by ~78% gross (the site renders this as ~80%), and a `find`-style listing on Bash compacts by ~80% gross. **Gross** means the raw shrink of the result list, measured before any overflow cap. The headline figure snip stands behind is **NET** — gross saved minus the cost of any output snip had to spill and the model later re-read (see below).

| Result set | Gross reduction |
|---|---|
| Grep matches (benchmark) | ~80% |
| `find` listing (Bash) | ~80% |

These figures use a fast `bytes/4`-class token estimate, not an exact tokenizer, so treat them as directional (±), not billing-exact. Run `/snip-gain` for your own NET number. The compaction itself is cheap — a grouped Grep set rewrites in about 0.13 ms, well under snip's `<15ms` hot-path budget.

## Recoverable Overflow

If the grouped result is *still* huge, snip does not plainly truncate it. It shows a bounded view trimmed to a token budget, then **spills** the full optimized output to a session file, leaving a one-line breadcrumb with the path:

```text
[snip: output truncated ~8000/12500 tok — full optimized output: <path>.
 Read this file ONLY if you need what's above.]
```

Nothing is discarded — the rest is recoverable with a plain Read. snip counts any such re-read as *induced cost*, the exact amount subtracted from gross to get NET. The default budget is **8000** tokens; over budget, snip keeps both ends and elides the middle. See [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) for the full mechanism.

## Configuration

The search optimizer is on by default. The two keys you are most likely to touch:

| Path | Default | Meaning |
|---|---|---|
| `optimizers.search.enabled` | `true` | Master toggle for the Grep + Glob optimizer. Set `false` to leave search output untouched. |
| `optimizers.search.overflow.max_tokens` | `8000` | Token budget before the view is capped and the rest spilled. Falls back to the global `overflow.max_tokens` when unset. |

Set either with `/snip-config`:

```json
{ "optimizers": { "search": { "enabled": true,
    "overflow": { "max_tokens": 8000 } } } }
```

```text
/snip-config set optimizers.search.enabled false
/snip-config set optimizers.search.overflow.max_tokens 4000
```

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">It can never break a search</div>
    <div class="callout__body">snip's hooks always exit 0. If anything goes wrong — a malformed result, an unexpected shape, an internal error — you get the original Grep or Glob output unchanged. snip also injects zero markdown into the model's context; it only rewrites the result list and adds that one small <code>[snip: …]</code> header line.</div>
  </div>
</div>

## See Also

- [Configuration]({{ '/docs/configuration/' | relative_url }}) — every config key, overflow budgets, and per-optimizer overrides.
- [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) — how the spill view, breadcrumb, and NET accounting fit together.
