---
title: Custom specs & transforms
description: Advanced reference for snip specs — declarative, regex-free pipelines that compact Bash, Grep, and Glob output, and how to add your own.
badges:
  - { text: "Reference", variant: accent }
  - { text: "Advanced", variant: neutral }
---

Most users never touch this page. snip already compacts the common commands out of the box. But when you want it to compact a command it does not yet recognize — or change how it compacts one — you write a **spec**. This is the reference for that.

A spec is declarative data, not code: it says *which* tool output to match and *what* sequence of operations to run on it. There is no regex and no scripting — you assemble a pipeline from a fixed, auditable set of building blocks. That is the whole point: the blocks are safe and predictable, so a spec you hand-write can never do something surprising.

## What A Spec Is

A spec binds to a **surface** — one of Claude Code's tool outputs — and matches the specific commands or file paths you care about. When a match fires, snip runs the tool output through the spec's ordered list of **transform ops**, each one shrinking or restructuring the text, and hands the model the compacted result. Zero markdown injected — snip rewrites the tool output itself, it does not add prose.

The same data format ships built-in (the specs that already handle `git`, `find`, `cargo`, test runners, and the like) and is what you add through config. So when you write one, you are using exactly the mechanism snip uses internally.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Only three surfaces are spec-extensible</div>
    <div class="callout__body">Specs work on the <strong>Bash</strong>, <strong>Grep</strong>, and <strong>Glob</strong> surfaces. The Read / Edit / Write surface is served by snip's built-in code optimizer and is <em>not</em> spec-extensible — a spec there is rejected when you add it. To tune Read, use <code>optimizers.read.mode</code> in <a href="{{ '/docs/configuration/' | relative_url }}">Configuration</a> instead.</div>
  </div>
</div>

## How To Add One

User specs live in the `specs` array of your config. Manage them through `/snip-config`:

```text
/snip-config spec add <json>     # add (or replace by name) a spec
/snip-config spec rm <name>      # remove a spec by name
/snip-config list                # print the whole config, specs included
```

When you add a spec, snip validates it can actually fire — a Bash spec must name a command, a Grep/Glob spec must not — and rejects it with a plain-English reason if it never could. Nothing silently no-ops.

**Override by name.** A user spec whose `name` matches a built-in *replaces* that built-in entirely on the same surface. A *new* name *adds* coverage without disturbing anything. So pick a fresh name to teach snip a new command; reuse a built-in's name only when you mean to override it.

## Anatomy Of A Spec

A spec is a small JSON object with these fields:

| Field | Required | What it does |
|---|---|---|
| `name` | yes | Stable identifier. Also the key you override a built-in by, and the key under `optimizers.<name>` to toggle it. |
| `surface` | yes | Which surface to attach to: `bash`, `grep`, or `glob`. |
| `bind` | for Bash | The matcher — which command or paths this spec fires on. |
| `transforms` | yes (effectively) | The ordered pipeline of ops run on the matched output. |
| `inject_flags` | no (Bash only) | Flags added to the command *before* it runs, to coax it into a machine-readable mode. |

### The Bind Block

`bind` decides *whether the spec fires*.

- For a **Bash** spec: `bind.cmd` is the command name to match (e.g. `"git"`, `"cargo"`, `"kubectl"`). `bind.subcommands` narrows it further (e.g. `["status"]`). `bind.cmd` is required for Bash.
- For a **Grep / Glob** spec: `bind.path_globs` scopes the spec to matching search paths. An empty or absent `path_globs` (the common case) means it matches every search. A Grep/Glob spec must *not* carry `bind.cmd` or `bind.subcommands`.

Path globs are regex-free wildcards: `*` matches any run of characters and deliberately spans `/` (so `src/*` behaves like `src/**`), and `?` matches exactly one character. A scoped spec stays out of the way when there is no path to confirm the scope against.

### The Transforms Pipeline

`transforms` is an ordered list. Each op takes the output as a list of lines, transforms it, and passes the result to the next op — applied strictly in array order, so order matters. Build the pipeline the way you would reason about it: parse the format first, then group or filter, then cap the size.

### Structured Flag Injection (Bash)

Some tools hide a clean, machine-readable mode behind a flag. `inject_flags` adds those flags before the command runs, so a `parse` op downstream gets the format it expects — for example forcing `cargo` into `--message-format=json`, or `git status` into `--porcelain=v2 --branch`.

<div class="callout callout--warning">
  <span class="callout__glyph" aria-hidden="true">!</span>
  <div>
    <div class="callout__label">Inject flags only on flag-permuting tools</div>
    <div class="callout__body">Reserve <code>inject_flags</code> for tools that accept flags after operands (git, cargo, rg, npm). Do <strong>not</strong> use it on classic coreutils like <code>ls</code>, <code>grep</code>, <code>df</code>, or <code>tree</code> — a trailing flag there gets read as a filename and breaks the command.</div>
  </div>
</div>

## The 15 Transform Ops

Each op is a JSON object with an `op` field (snake_case) plus any parameters. Listed here with a one-line description; several carry options covered below.

| Op | What it does |
|---|---|
| `parse` | Decodes a known machine format and re-emits compact, familiar lines (see the parse formats below). |
| `dedupe` | Collapses runs of consecutive identical lines to `<line> (×N)`. |
| `group` | Collapses a shared path/directory prefix across consecutive lines into one header plus indented members. |
| `keep` | Keeps only lines that satisfy a string predicate. |
| `drop` | Drops lines that satisfy a string predicate (the inverse of `keep`). |
| `rank` | Stably reorders lines so the most useful survive a later size cap. |
| `template` | Re-emits each line through a compact template, substituting it into the first `{}`. |
| `strip_ansi` | Removes ANSI color/escape sequences and `\r` progress-bar overwrites. Lossless. |
| `squeeze` | Collapses runs of blank lines to one and trims trailing whitespace. |
| `fingerprint` | Collapses near-identical log lines (equal after masking variable tokens) to `<sample> (×N)`. |
| `fold_frames` | Folds runs of framework/runtime stack frames to `… (N framework frames)`, keeping your app's frames. |
| `fold_diff` | Folds long runs of unchanged diff context to `… (N unchanged)`, keeping the changed lines and headers. |
| `test_rollup` | Collapses each run of passing-test lines to `… (N passed)`, leaving failures and the summary in place. |
| `truncate` | Keeps the first `head` and last `tail` lines, replacing the middle with `… (N lines elided)`. |
| `project` | Whitespace-splits each line and keeps only the chosen 0-based column indices. |

### Op Parameters

A few ops take configuration:

| Op | Parameters |
|---|---|
| `keep` / `drop` / `test_rollup` | `pred`: a predicate `{ "match": "...", "value": "..." }` where `match` is `contains`, `starts_with`, `ends_with`, or `equals`. There is no `not` — use `drop` for negation. |
| `group` | `by`: `file`, `dir`, or `auto` (`file` when a line carries a `:line:` segment, else `dir`). |
| `rank` | `by`: `errors_first` (its only value) — floats lines containing `error`, `fail`, `panic`, `exception`, or `warning` to the front. |
| `template` | `each`: a template string containing `{}`. |
| `truncate` | `head` and `tail`: line counts. Both required; no defaults. |
| `project` | `cols`: 0-based column indices to keep; `sep`: the join separator (default a single space). |
| `fingerprint` | Options with defaults: `enabled` `true`, `mask_numbers` `true`, `mask_hex` `true`, `mask_uuid` `true`, `window` `consecutive`, `keep_sample` `true`, `protect` `["error","fail","panic","exception","warning"]`. |
| `fold_diff` | `enabled` `true`, `min_run` `4` (shortest run to fold), `context` `0` (lines kept each side of an elided run). |
| `fold_frames` | `enabled` `true`, `keep_top` `1` (top frames kept per run), `framework_prefixes` (the path/module markers that mark a frame as framework). |

<div class="callout callout--tip">
  <span class="callout__glyph" aria-hidden="true">✓</span>
  <div>
    <div class="callout__label">Output is never dropped</div>
    <div class="callout__body">Every parse format keeps lines it does not recognize verbatim, and the generic encoders bail out and return the input unchanged when it does not conform or would not get smaller. A spec compacts what it understands and passes the rest through.</div>
  </div>
</div>

## The 9 Parse Formats

The `parse` op takes a `format`. Six decode a specific tool's machine output; three are generic encoders. The identifier in the table is the exact value you write for `format`.

| Format | What it decodes |
|---|---|
| `git_status_v2` | `git status --porcelain=v2 --branch` → the familiar `on <branch>` line plus one short `XY path` per change. |
| `cargo_json` | `cargo --message-format=json` → one `level[code] file:line:col: message` per diagnostic, with `help`/`note` children. |
| `eslint_json` | `eslint --format=json` → `file:line:col: severity rule: message` per problem; a clean run collapses to `eslint: 0 problems`. |
| `ruff_json` | `ruff check --output-format=json` → `file:row:col: code message` per violation; clean run → `ruff: 0 problems`. |
| `go_test_json` | `go test -json` → failing tests with output plus a per-package passed/failed/skipped tally. |
| `jest_json` | `jest --json` → a failed/passed/total tally plus one line per failed assertion. |
| `json_minify` | Pretty-printed JSON → minified, whitespace-free JSON. |
| `json_array_table` | A uniform JSON array of objects → a CSV-style header + value rows (internally, TOON). |
| `table_collapse` | A whitespace table → drops every column that is constant across all rows, noting it as `[const COL=val]`. |

The six tool decoders pair naturally with `inject_flags` — inject the flag that produces the machine format, then `parse` it.

## A Worked Example

Say you run `kubectl get pods` a lot and its wide tables eat context. snip does not special-case `kubectl`, so write a spec: parse the table to drop constant columns, then cap the size.

```json
{
  "name": "kubectl-get",
  "surface": "bash",
  "bind": { "cmd": "kubectl", "subcommands": ["get"] },
  "transforms": [
    { "op": "parse", "format": "table_collapse" },
    { "op": "truncate", "head": 80, "tail": 20 }
  ]
}
```

Add it in one line:

```text
/snip-config spec add '{"name":"kubectl-get","surface":"bash","bind":{"cmd":"kubectl","subcommands":["get"]},"transforms":[{"op":"parse","format":"table_collapse"},{"op":"truncate","head":80,"tail":20}]}'
```

Now `kubectl get` output runs through the pipeline. `table_collapse` drops any column whose value is identical on every row (a shared namespace, say) and prepends a `[const NAMESPACE=default]` note; `truncate` keeps the first 80 and last 20 lines if the result is still long. Here is the shape of the effect:

```text
# before — wide, every row repeats the namespace
NAMESPACE   NAME              READY   STATUS    RESTARTS   AGE
default     api-7d9f…-2xkq    1/1     Running   0          4d
default     api-7d9f…-9wqp    1/1     Running   0          4d
…

# after
[const NAMESPACE=default]
NAME              READY   STATUS    RESTARTS   AGE
api-7d9f…-2xkq    1/1     Running   0          4d
api-7d9f…-9wqp    1/1     Running   0          4d
… (140 lines elided)
```

For a Grep example, an unscoped spec with `auto` grouping dedupes matches, groups them by file or directory, then truncates:

```json
{
  "name": "search",
  "surface": "grep",
  "transforms": [
    { "op": "dedupe" },
    { "op": "group", "by": "auto" },
    { "op": "truncate", "head": 80, "tail": 20 }
  ]
}
```

Reusing the name `search` here *overrides* the built-in Grep behavior. Pick a different name to layer on top instead.

## When A Custom Spec Is Worth It

Lead with the built-ins. snip already compacts the heavy hitters — `git`, `find`, `ls`, `cargo`, and the common per-language test and lint tools — and auto-detects unrecognized JSON, tables, and repetitive logs in long Bash output. For most workflows you will never need a spec.

Reach for a custom spec when:

- You repeatedly run a **specific command snip does not recognize** that produces large, structured output (a CLI like `kubectl`, `terraform`, `docker`, or an in-house tool).
- The output has a **shape a transform op already handles** — a wide table, a JSON array, a noisy log, a stack trace, a long diff — so you can express the compaction without regex or scripting.
- You want to **change how snip compacts a built-in command**, in which case you override it by name.

A spec is *not* worth it when the savings would be small (the no-inflation guard leaves a view that does not shrink untouched anyway), when the output is already terse, or when the compaction you want cannot be assembled from the fixed op vocabulary. The closed vocabulary is the safety guarantee — anything it cannot express is out of scope for a user spec by design.

Bear in mind that any compaction here is a **gross** per-surface saving; the headline figure snip stands behind is **NET** — gross saved minus the cost of re-reading anything that spilled — and token counts are a fast estimate, not exact billing. See [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) for how that is reported.

## See Also

- [Configuration]({{ '/docs/configuration/' | relative_url }}) — the full config layer model, the `specs` array, and `/snip-config`.
- [Bash]({{ '/docs/bash/' | relative_url }}) — which commands snip recognizes out of the box, and how the Bash surface compacts them.
