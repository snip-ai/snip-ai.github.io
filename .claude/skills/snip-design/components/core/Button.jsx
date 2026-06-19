import React from "react";

/**
 * snip — Button
 * Square-ish, terminal-tool button. Crab-red primary, slate
 * secondary, quiet ghost. Optional leading/trailing icon slot.
 */
export function Button({
  variant = "primary",
  size = "md",
  iconLeft = null,
  iconRight = null,
  fullWidth = false,
  disabled = false,
  type = "button",
  href,
  children,
  style = {},
  ...rest
}) {
  const sizes = {
    sm: { padding: "0 12px", height: 32, font: "var(--text-sm)", gap: 6 },
    md: { padding: "0 18px", height: 42, font: "var(--text-base)", gap: 8 },
    lg: { padding: "0 26px", height: 52, font: "var(--text-md)", gap: 10 },
  };
  const s = sizes[size] || sizes.md;

  const variants = {
    primary: {
      background: "var(--action-primary)",
      color: "var(--action-primary-text)",
      border: "1px solid var(--action-primary)",
    },
    secondary: {
      background: "var(--ink-800)",
      color: "var(--mist-50)",
      border: "1px solid var(--ink-800)",
    },
    outline: {
      background: "transparent",
      color: "var(--text-strong)",
      border: "1px solid var(--border-strong)",
    },
    ghost: {
      background: "transparent",
      color: "var(--text-body)",
      border: "1px solid transparent",
    },
  };
  const v = variants[variant] || variants.primary;

  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: s.gap,
    height: s.height,
    padding: s.padding,
    width: fullWidth ? "100%" : "auto",
    fontFamily: "var(--font-mono)",
    fontSize: s.font,
    fontWeight: "var(--weight-medium)",
    letterSpacing: "0.01em",
    lineHeight: 1,
    textDecoration: "none",
    borderRadius: "var(--radius-sm)",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.45 : 1,
    transition: "transform var(--dur-fast) var(--ease-out), filter var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out)",
    whiteSpace: "nowrap",
    ...v,
    ...style,
  };

  const onEnter = (e) => { if (!disabled) e.currentTarget.style.filter = "brightness(1.08)"; };
  const onLeave = (e) => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "none"; };
  const onDown = (e) => { if (!disabled) e.currentTarget.style.transform = "translateY(1px)"; };
  const onUp = (e) => { if (!disabled) e.currentTarget.style.transform = "none"; };

  const inner = (
    <>
      {iconLeft && <span style={{ display: "inline-flex" }}>{iconLeft}</span>}
      {children}
      {iconRight && <span style={{ display: "inline-flex" }}>{iconRight}</span>}
    </>
  );

  const handlers = { onMouseEnter: onEnter, onMouseLeave: onLeave, onMouseDown: onDown, onMouseUp: onUp };

  if (href && !disabled) {
    return (
      <a href={href} style={base} {...handlers} {...rest}>{inner}</a>
    );
  }
  return (
    <button type={type} disabled={disabled} style={base} {...handlers} {...rest}>{inner}</button>
  );
}
