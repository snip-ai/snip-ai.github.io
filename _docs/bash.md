---
title: Bash
description: How snip's Bash surface runs your shell commands through a PreToolUse hook and compacts recognized command output, exit-0 and never corrupting.
badges:
  - { text: "Surface", variant: accent }
  - { text: "command optimizer", variant: dark }
---

The Bash surface is where snip compacts the output of shell commands you run in Claude Code. It runs your command for you, then shrinks the parts of the output that are noisy and repetitive — `git status`, `find`, `cargo test`, `pytest`, and friends — before the model ever sees them. The mechanism is the `command` optimizer, wired to Claude Code's `PreToolUse` hook on the Bash tool.

## How It Works

A "surface" is one of the four token-heavy tool outputs snip optimizes (Read, Bash, Grep, Glob); a "hook" is the point where Claude Code hands that output to snip. On Bash the hook is `PreToolUse` — snip needs to run the command itself to capture its output.

When you run a Bash command, snip's hook fires **before** Claude Code executes it. Instead of running your command directly, snip transparently re-runs the exact same command through a wrapper, captures its output, and compacts what it recognizes. You still see the command's real result and its real exit code — just smaller.

Three things make this safe to do automatically:

- **Your command runs verbatim.** The exact bytes you typed round-trip through the wrapper with no shell re-quoting. snip does not rewrite your command; it instruments how the output is captured.
- **Only stdout is compacted.** Standard error and standard input pass through untouched. A command that writes its results to stderr gets no compaction.
- **Worst case is no change.** If anything is unexpected — output snip doesn't recognize, a parse that fails, a panic — the hook returns the original output unchanged and exits 0. snip can never break a command.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">POSIX shells only</div>
    <div class="callout__body">The command surface runs through a POSIX shell — Git Bash on Windows, which Claude Code's Bash tool already requires. PowerShell, <code>cmd</code>, <code>nu</code>, and <code>fish</code> are never optimized; their output passes through unchanged. Read and Grep / Glob work everywhere.</div>
  </div>
</div>

## The Command Catalog

snip recognizes commands through a declarative catalog — pure data, no regex and no scripting. The catalog is organized into families: a **base shell** set, a **git** set, and **per-language test-and-lint** sets. For a recognized command, snip quietly injects machine-format flags before running it (so the tool emits clean, parseable output), then folds that output down.

Here are representative families and what each does:

| Command | What snip does | Reduction |
|---|---|---|
| `git status` | groups, dedupes, and condenses into a compact machine-parsed listing | — |
| `git diff` / `git show` | folds large diff hunks down to their shape | — |
| `git log` | condenses to a one-line-per-commit summary | — |
| `find` | dedupes, groups by directory, truncates | **~80%** gross |
| `ls` | dedupes and truncates | **~39%** gross |
| `cargo test` / `run` / `bench` | rolls up passing tests into a count, folds stack frames | — |
| `cargo build` / `check` / `clippy` | parses diagnostics, ranks errors first | — |
| `pytest` | strips ANSI, folds frames, ranks errors first | — |
| `jest` / `eslint` / `ruff` / `go test` | parses the tool's structured output into a compact summary | — |

The percentages are **gross** — they measure how much smaller the compacted output is on a synthetic benchmark, before any overflow recovery. The headline number snip stands behind is **NET** (gross saved minus the cost of re-reading anything snip spilled), which is never higher and is lower whenever a spill gets re-read; see [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}). And because token counts use a fast `bytes/4`-class estimate rather than an exact tokenizer, treat every figure as `~`, not to the digit.

Here is what a `find` compaction looks like in practice (output formatting is illustrative):

```text
# before — a long, repetitive listing
src/handlers/auth.rs
src/handlers/users.rs
src/handlers/posts.rs
...hundreds more lines...

# after — grouped by directory, deduped, truncated
[snip: find | grouped by dir, 312 -> 41 lines]
src/handlers/  (28 files)
src/models/    (14 files)
tests/         (9 files)
...
```

`cargo test` and `pytest` follow the same idea — passing tests roll up to a count, while failures and stack frames stay readable:

```text
[snip: cargo test | rollup]
142 passed; 1 failed

failures:
    auth::tests::rejects_expired_token
    assertion failed: token.is_expired()
```

## Auto-Detect: Unrecognized Output

For commands snip doesn't have a catalog entry for, it still tries. After running the command, snip auto-detects the *shape* of the output:

- **JSON** (output leading with `{` or `[`) is minified to one line — or, if it's a uniform array of objects, turned into a compact columnar **TOON table**.
- **Repetitive logs** are **fingerprint-folded**: near-identical lines that differ only in numbers, hex, or UUIDs collapse into one template marked `(×N)`. Any line containing `error`, `fail`, `panic`, `exception`, or `warning` is protected and kept.

Auto-detect is conservative by design. It only fires when output is at least `optimizers.command.autodetect.min_lines` long (default **20**), and only emits a result when that result is strictly smaller than the original. Short or non-repetitive output is left alone.

Each behavior has its own toggle:

| Config key | Default | Meaning |
|---|---|---|
| `optimizers.command.autodetect.enabled` | `true` | master switch for auto-detecting unrecognized output |
| `optimizers.command.autodetect.json` | `true` | minify or tabularize detected JSON |
| `optimizers.command.autodetect.table` | `true` | render uniform JSON arrays as a TOON table |
| `optimizers.command.autodetect.log` | `true` | fingerprint-fold repetitive logs |
| `optimizers.command.autodetect.min_lines` | `20` | only auto-detect at or above this many lines |

## Toggling What Gets Compacted

You can turn off a single recognized command or a whole family without disabling the surface. Use the `optimizers.command.rules` dotted keys — a disabled rule drops that spec, so the command passes through unoptimized:

```json
{
  "optimizers": {
    "command": {
      "rules": {
        "git": false,
        "find": false
      }
    }
  }
}
```

Set these with `/snip-config set optimizers.command.rules.git false`. To turn the whole surface off, set `optimizers.command.enabled` to `false`. The full key list is on the [Configuration]({{ '/docs/configuration/' | relative_url }}) page; to add your own command specs, see [Custom specs & transforms]({{ '/docs/specs/' | relative_url }}).

## Safety And Limits

- **Hard 110-second timeout.** Every wrapped command is capped at 110 seconds — deliberately under Claude Code's 120-second default, so snip can never be the reason a command hangs. A timed-out command is killed and returns exit code `124` (the `timeout(1)` convention) with whatever partial output it produced.
- **Closed vocabulary.** The catalog and its transforms are declarative data — no regex, no scripting, nothing executable. That eliminates an entire class of injection and runaway-pattern risk.
- **Fail-safe.** If snip can't safely wrap a command, or the output comes back in an unexpected shape, it returns the original output unchanged. Some commands are always left verbatim: backgrounded commands, anything that redirects its own stdout, and interactive or streaming tools (`vim`, `less`, `ssh`, `tail`, `watch`, and similar) that would hang or have nothing useful to compact.

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Your exit code is preserved</div>
    <div class="callout__body">Compaction never changes a command's real exit code — except on the 110-second timeout, where you get exit <code>124</code>. The output you see is the model's signal too; nothing is invented and no markdown is injected.</div>
  </div>
</div>

When compacted output is still very large, it flows into the **overflow / spill** service: snip shows a bounded view and writes the full optimized output to a session file with a short breadcrumb, so the model reads the rest only if it actually needs it. On the command surface that budget defaults to **6000 tokens** (leaner than the 8000 used elsewhere), and any such re-read is what the NET figure subtracts. See [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}).

## See Also

- [Configuration]({{ '/docs/configuration/' | relative_url }}) — every `optimizers.command.*` key and its default.
- [Custom specs & transforms]({{ '/docs/specs/' | relative_url }}) — add or override command specs declaratively.
- [Recoverable overflow]({{ '/docs/overflow/' | relative_url }}) — how snip spills oversized output recoverably.
