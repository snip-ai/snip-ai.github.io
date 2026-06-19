Primary action control for snip — a monospace, square-ish button. Use `primary` (crab red) for the main install/CTA, `secondary` (slate) for paired actions, `outline`/`ghost` for low-emphasis.

```jsx
<Button variant="primary" size="lg" href="#install">Install snip</Button>
<Button variant="outline">Read the docs</Button>
<Button variant="ghost" size="sm" iconLeft={<span>$</span>}>Copy</Button>
```

Variants: `primary | secondary | outline | ghost`. Sizes: `sm | md | lg`. Pass `href` to render as a link, `iconLeft`/`iconRight` for icon slots, `fullWidth` to stretch.
