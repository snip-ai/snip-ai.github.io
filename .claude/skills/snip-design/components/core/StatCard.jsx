import React from "react";

/**
 * snip — StatCard
 * A single headline metric (value + label) with an optional
 * trend/footnote and a thin ASCII-style bar. Built for the
 * "tokens saved / commands filtered / avg savings" rows.
 */
export function StatCard({
  value,
  label,
  footnote = null,
  bar = null,          // 0..1 — draws a thin progress bar
  accent = false,      // crab-red value
  align = "left",
  style = {},
  ...rest
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "var(--space-5)",
        background: "var(--surface-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-md)",
        boxShadow: "var(--shadow-xs)",
        textAlign: align,
        ...style,
      }}
      {...rest}
    >
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "var(--text-2xl)",
          fontWeight: "var(--weight-bold)",
          letterSpacing: "var(--tracking-tight)",
          lineHeight: 1,
          color: accent ? "var(--red-500)" : "var(--text-strong)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--text-xs)",
          letterSpacing: "var(--tracking-caps)",
          textTransform: "uppercase",
          color: "var(--text-muted)",
        }}
      >
        {label}
      </div>
      {bar != null && (
        <div style={{ height: 6, borderRadius: "var(--radius-pill)", background: "var(--slate-100)", overflow: "hidden", marginTop: 4 }}>
          <div style={{ width: `${Math.max(0, Math.min(1, bar)) * 100}%`, height: "100%", background: accent ? "var(--red-500)" : "var(--term-green)" }} />
        </div>
      )}
      {footnote && (
        <div style={{ fontSize: "var(--text-xs)", color: "var(--text-faint)", marginTop: 2 }}>{footnote}</div>
      )}
    </div>
  );
}
