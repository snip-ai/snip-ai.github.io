Copyable single-line command block for install & usage docs. Coral `$` prompt, monospace command, click-to-copy button that flips to a green "copied ✓".

```jsx
<CommandLine command="brew install edouard-claude/tap/snip" />
<CommandLine command="snip init" theme="paper" />
<CommandLine command="snip gain --weekly" copyable={false} />
```

`theme="ink"` (dark, default) for hero/landing; `theme="paper"` for inline docs. Set `prompt` to change the glyph, `copyable={false}` to drop the button.
