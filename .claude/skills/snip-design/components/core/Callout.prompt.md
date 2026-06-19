Documentation admonition for the snip wiki/docs pages. Left accent rule, glyph chip, mono label.

```jsx
<Callout variant="tip" title="Zero overhead">No filter match? The command passes through unchanged.</Callout>
<Callout variant="warning">Requires Go 1.25+ when building from source.</Callout>
<Callout variant="danger">Dangerous commands (rm -rf, sudo) require explicit confirmation.</Callout>
```

Variants: `note | tip | warning | danger`. Omit `title` to use the default uppercase label.
