---
title: Troubleshooting & FAQ
description: Common snip questions answered — no savings yet, missing binary, Edit safety, write-guard, turning it off, timeouts, Windows, updates, and config.
badges:
  - { text: "Reference", variant: accent }
  - { text: "FAQ", variant: neutral }
---

Quick answers to the questions that come up most after installing snip. Each one names the mechanism, then the fix. If your question is about a number, see [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}); if it is about a path or a download, see [Installation]({{ '/docs/installation/' | relative_url }}).

### I installed snip but I see no savings yet

Expected on your first session. On the first run snip kicks off a detached background download of the prebuilt binary for your platform — while that runs, the hooks pass through and your tool output is unoptimized. The binary becomes active the **next** session.

Confirm it landed:

```text
/snip-status
```

If `/snip-status` reports a version, snip is installed and will optimize from now on. Nothing to do but start a new session.

### `/snip-status` shows no version / the binary did not install

The background download failed. The usual causes:

- You were **offline** when the session started.
- You are on an **unsupported platform**. snip ships four prebuilt targets: macOS arm64, macOS x64, Linux x64, and Windows x64. **arm64 Linux is not built** — there is no binary to fetch.
- No POSIX shell or `curl` was available, or the checksum did not verify.

snip degrades to pass-through in every one of these cases — your tool output is returned unchanged, and Claude Code is never broken. The version check retries automatically on later sessions, so a transient network failure resolves itself. On an unsupported platform it stays pass-through by design.

<div class="callout callout--note">
  <span class="callout__glyph" aria-hidden="true">›</span>
  <div>
    <div class="callout__label">Pass-through is safe</div>
    <div class="callout__body">If anything is missing, snip's hooks exit cleanly and hand back the original output. You lose the savings, not the tool.</div>
  </div>
</div>

### Are my Edits safe?

Yes — snip is Edit-safe in every Read mode, including `medium` and `high`. When the model edits a file it saw in compacted form, snip maps that compacted view back to the real bytes automatically, so the Edit applies to your actual file. There is no command to run and nothing to confirm; it just works. See [Read]({{ '/docs/read/' | relative_url }}) for how the modes differ.

### A Write asked me to confirm something

That is **write-guard**. It triggers when a Write would save the stripped or compacted view back over your real file — which would silently drop whatever snip compacted out. The guard pauses and asks before that can happen, so you never overwrite source with a reduced copy. Confirm only if you genuinely intend to write that content.

### How do I turn snip off?

Two scopes. To turn off everything (all hooks pass through unchanged):

```text
/snip-disable
```

Re-enable with `/snip-enable`. To disable a single surface instead, set its optimizer off and leave the rest running:

```text
/snip-config set optimizers.read.enabled false
```

The `<name>` in `optimizers.<name>.enabled` is `read`, `command`, or `search`. Full options are in [Configuration]({{ '/docs/configuration/' | relative_url }}).

### It seems slow on a huge file

snip skips very large source files — about 1 MB and up — and reads them normally. Compacting them would cost more than it saves and would slow the fast hot path, so they are left untouched. You will see the full, unoptimized file; that is intentional, not a failure.

### My Bash command timed out

snip wraps Bash commands with a **110-second** timeout, which sits just under Claude Code's 120-second default so snip returns control first. A command that hits the limit comes back with **exit code 124**. If you expect a long-running command, that is the cap — shorten the work or split it up. See [Bash]({{ '/docs/bash/' | relative_url }}).

### Does this work on Windows?

Yes, through Git Bash. snip's hooks run via bash, which Claude Code's Bash tool already requires on Windows, so there is nothing extra to install. The Windows x64 binary is one of the four prebuilt targets.

### Will snip change my repo or files?

No. Every piece of snip state — the binary, your config, the stats database, the session cache, and overflow spills — lives in your OS data directory. snip never writes to your source files and never patches your `settings.json`. Your repo is untouched. Paths for each OS are in [Installation]({{ '/docs/installation/' | relative_url }}).

### The numbers look approximate

They are. Token counts come from a fast `bytes/4`-class estimate, not an exact tokenizer, so figures are directionally honest, not billing-exact — treat percentages as ± and read the `~`. The headline snip reports is **NET** (input saved minus the cost of re-reading any spilled output), not gross per-surface savings. [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) explains the difference and how `/snip-gain` computes it.

### How do I update snip?

Updates follow the **plugin** version — there is no self-update command. On session start snip runs a throttled (~once/24h) check comparing the plugin version to the installed binary; on a mismatch it re-downloads the matching binary in the background, active the next session. To trigger the check on demand:

```text
/snip-update
```

### Where are my config and data?

In your OS data directory, alongside the binary:

| OS | Data directory |
|---|---|
| macOS | `~/Library/Application Support/snip` |
| Windows | `%APPDATA%\snip` |
| Linux | `$XDG_DATA_HOME/snip` (default `~/.local/share/snip`) |

Override the location with the `SNIP_HOME` environment variable. Your config is a small JSON file inside this directory — read or change it with `/snip-config`, never by hand-editing. Full details, including the binary path, are in [Installation]({{ '/docs/installation/' | relative_url }}).

## See Also

- [Installation]({{ '/docs/installation/' | relative_url }}) — platforms, data dir, and the bootstrap download.
- [Slash-commands]({{ '/docs/slash-commands/' | relative_url }}) — every command, including `/snip-status` and `/snip-config`.
- [Measuring savings]({{ '/docs/measuring-savings/' | relative_url }}) — what NET means and how `/snip-gain` reports it.
