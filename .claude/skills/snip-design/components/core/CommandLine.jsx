import React from "react";

/**
 * snip — CommandLine
 * A copyable one-line command block for install / usage docs.
 * Coral "$" prompt, monospace command, click-to-copy affordance.
 * Light ("paper") or dark ("ink") theme.
 */
export function CommandLine({
  command = "",
  prompt = "$",
  theme = "ink",
  copyable = true,
  style = {},
  ...rest
}) {
  const [copied, setCopied] = React.useState(false);

  const copy = () => {
    try {
      navigator.clipboard?.writeText(command);
    } catch (e) { /* noop */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const dark = theme === "ink";
  const palette = dark
    ? { bg: "var(--ink-800)", bd: "var(--ink-700)", fg: "var(--mist-50)", btn: "var(--slate-300)", btnHover: "var(--mist-50)" }
    : { bg: "var(--surface-sunken)", bd: "var(--border-default)", fg: "var(--text-strong)", btn: "var(--slate-400)", btnHover: "var(--red-500)" };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 14px 12px 16px",
        background: palette.bg,
        border: `1px solid ${palette.bd}`,
        borderRadius: "var(--radius-sm)",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--text-sm)",
        lineHeight: 1.4,
        ...style,
      }}
      {...rest}
    >
      <code style={{ flex: 1, color: palette.fg, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        <span style={{ color: "var(--red-300)", userSelect: "none", marginRight: 10 }}>{prompt}</span>
        {command}
      </code>
      {copyable && (
        <button
          onClick={copy}
          aria-label="Copy command"
          style={{
            flex: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 10px",
            background: "transparent",
            border: `1px solid ${palette.bd}`,
            borderRadius: "var(--radius-xs)",
            color: copied ? "var(--term-green)" : palette.btn,
            fontFamily: "var(--font-mono)",
            fontSize: "var(--text-xs)",
            fontWeight: "var(--weight-medium)",
            cursor: "pointer",
            transition: "color var(--dur-fast) var(--ease-out)",
            whiteSpace: "nowrap",
          }}
          onMouseEnter={(e) => { if (!copied) e.currentTarget.style.color = palette.btnHover; }}
          onMouseLeave={(e) => { if (!copied) e.currentTarget.style.color = palette.btn; }}
        >
          {copied ? "copied ✓" : "copy"}
        </button>
      )}
    </div>
  );
}
