---
name: snip-design
description: Use this skill to generate well-branded interfaces and assets for snip (the unified token/context optimizer for Claude Code — a Rust binary shipped as a Claude Code plugin that compacts Read/Bash/Grep/Glob output with zero markdown injected), either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the `readme.md` file within this skill, and explore the other available files (tokens, components, guidelines specimen cards, and the `ui_kits/website` recreation).

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out (`assets/logo.svg`) and create static HTML files for the user to view, linking `styles.css` for tokens. If working on production code, copy assets and read the rules here to become an expert in designing with the snip brand.

Brand in one breath: terminal-tool-meets-clean-docs. Crab red (`#E5392E`) as the lone accent over a slate→ink neutral ramp; dark terminal windows carry the personality; Space Grotesk headings, IBM Plex Sans body, JetBrains Mono everywhere CLI. Lowercase `snip`. Numbers lead and stay honest (NET savings, ± not to the digit). ASCII/box-art and diffs instead of icons. No gradients, no emoji, small square radii, crisp 1px hairlines. Distribution is Claude-Code-plugin-only (`/plugin install snip@snip`) — never “brew/go install” or “snip init”.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
