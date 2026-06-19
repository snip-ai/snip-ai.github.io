import React from "react";

/**
 * snip — Callout
 * Docs admonition block (note / tip / warning / danger). Left
 * accent rule + tinted surface + mono label. For wiki-style
 * documentation pages.
 */
export function Callout({
  variant = "note",
  title,
  children,
  style = {},
  ...rest
}) {
  const map = {
    note:    { accent: "var(--slate-400)",  bg: "var(--surface-sunken)",        label: "NOTE",    glyph: "›" },
    tip:     { accent: "var(--term-green)", bg: "rgba(78,203,113,0.08)",        label: "TIP",     glyph: "✓" },
    warning: { accent: "var(--term-amber)", bg: "rgba(229,185,90,0.10)",        label: "WARNING", glyph: "!" },
    danger:  { accent: "var(--red-500)",    bg: "var(--red-50)",                label: "DANGER",  glyph: "✕" },
  };
  const m = map[variant] || map.note;

  return (
    <div
      role="note"
      style={{
        display: "flex",
        gap: 14,
        padding: "var(--space-4) var(--space-5)",
        background: m.bg,
        borderLeft: `3px solid ${m.accent}`,
        borderRadius: "var(--radius-sm)",
        ...style,
      }}
      {...rest}
    >
      <span
        aria-hidden="true"
        style={{
          flex: "none",
          width: 22,
          height: 22,
          marginTop: 1,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "var(--radius-xs)",
          background: m.accent,
          color: "var(--white)",
          fontFamily: "var(--font-mono)",
          fontSize: 13,
          fontWeight: "var(--weight-bold)",
          lineHeight: 1,
        }}
      >
        {m.glyph}
      </span>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--weight-bold)",
            letterSpacing: "var(--tracking-caps)",
            color: m.accent,
            marginBottom: children ? 4 : 0,
          }}
        >
          {title || m.label}
        </div>
        {children && (
          <div
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--text-sm)",
              lineHeight: "var(--leading-normal)",
              color: "var(--text-body)",
            }}
          >
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
