import React from "react";

/**
 * snip — Badge
 * Compact label for filter categories, savings %, statuses,
 * version tags. Monospace by default to match the CLI voice.
 */
export function Badge({
  variant = "neutral",
  size = "md",
  mono = true,
  dot = false,
  children,
  style = {},
  ...rest
}) {
  const palettes = {
    neutral: { bg: "var(--slate-100)", fg: "var(--slate-500)", bd: "var(--slate-200)" },
    accent:  { bg: "var(--red-50)",   fg: "var(--red-600)",   bd: "var(--red-200)" },
    solid:   { bg: "var(--red-500)",  fg: "var(--white)",     bd: "var(--red-500)" },
    success: { bg: "rgba(78,203,113,0.14)", fg: "#2E8F4E",    bd: "rgba(78,203,113,0.4)" },
    info:    { bg: "rgba(95,184,201,0.14)", fg: "#2F7E8E",    bd: "rgba(95,184,201,0.4)" },
    dark:    { bg: "var(--ink-800)",  fg: "var(--mist-50)",   bd: "var(--ink-700)" },
  };
  const p = palettes[variant] || palettes.neutral;

  const sizes = {
    sm: { fs: "var(--text-xs)", pad: "2px 7px", h: 18 },
    md: { fs: "var(--text-xs)", pad: "3px 9px", h: 22 },
    lg: { fs: "var(--text-sm)", pad: "4px 12px", h: 28 },
  };
  const s = sizes[size] || sizes.md;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: s.h,
        padding: s.pad,
        fontFamily: mono ? "var(--font-mono)" : "var(--font-body)",
        fontSize: s.fs,
        fontWeight: "var(--weight-medium)",
        letterSpacing: "0.01em",
        lineHeight: 1,
        color: p.fg,
        background: p.bg,
        border: `1px solid ${p.bd}`,
        borderRadius: "var(--radius-pill)",
        whiteSpace: "nowrap",
        ...style,
      }}
      {...rest}
    >
      {dot && (
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", flex: "none" }} />
      )}
      {children}
    </span>
  );
}
