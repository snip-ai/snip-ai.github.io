import React from "react";

/**
 * snip — Terminal
 * The brand's signature surface: a dark terminal window with a
 * title bar (traffic lights + label) and a monospace body. Pass
 * pre-formatted text or coloured <span>s as children; box-drawing
 * characters and ASCII bars render exactly as written.
 */
export function Terminal({
  title = "zsh",
  lights = true,
  prompt = null,
  padding = 20,
  maxHeight,
  children,
  style = {},
  ...rest
}) {
  return (
    <div
      style={{
        background: "var(--surface-terminal)",
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--ink-700)",
        boxShadow: "var(--shadow-terminal)",
        overflow: "hidden",
        fontFamily: "var(--font-mono)",
        ...style,
      }}
      {...rest}
    >
      {/* chrome */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          height: 40,
          padding: "0 14px",
          background: "var(--ink-900)",
          borderBottom: "1px solid var(--ink-700)",
        }}
      >
        {lights && (
          <div style={{ display: "flex", gap: 7 }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <span key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />
            ))}
          </div>
        )}
        <span
          style={{
            flex: 1,
            textAlign: "center",
            fontSize: "var(--text-xs)",
            color: "var(--slate-300)",
            letterSpacing: "0.02em",
            marginRight: lights ? 50 : 0,
          }}
        >
          {title}
        </span>
      </div>

      {/* body */}
      <pre
        style={{
          margin: 0,
          padding,
          maxHeight,
          overflow: maxHeight ? "auto" : "visible",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--text-sm)",
          lineHeight: "var(--leading-mono)",
          color: "var(--mist-50)",
          whiteSpace: "pre",
          tabSize: 2,
        }}
      >
        {prompt && (
          <span style={{ color: "var(--red-300)" }}>{prompt} </span>
        )}
        {children}
      </pre>
    </div>
  );
}
