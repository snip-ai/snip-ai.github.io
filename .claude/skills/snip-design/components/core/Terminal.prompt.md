snip's signature surface — a dark terminal window with a chrome title bar and monospace body. Use it to show CLI output, the `snip gain` dashboard, ASCII diagrams, and before/after demos. Box-drawing chars (`│ ─ ┌ ┘`) and bar glyphs (`█ ▇ ░`) render exactly as written.

```jsx
<Terminal title="snip — gain">
{`Commands filtered     128
Tokens saved          `}<span style={{color:"var(--term-green)"}}>2.3M</span>{`
Efficiency            Elite

███████████████████░ 100%`}
</Terminal>
```

Use coloured `<span>`s (`--term-green`, `--red-300`, `--term-cyan`) to mimic ANSI output. Set `prompt="$"` for a command line, `maxHeight` to scroll long logs, `lights={false}` for a bare panel.
