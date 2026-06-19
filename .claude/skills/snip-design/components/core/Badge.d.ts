import * as React from "react";

export interface BadgeProps {
  /** @default "neutral" */
  variant?: "neutral" | "accent" | "solid" | "success" | "info" | "dark";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Use the monospace family. @default true */
  mono?: boolean;
  /** Show a leading status dot. @default false */
  dot?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Compact pill for filter categories, savings %, version tags and statuses. */
export function Badge(props: BadgeProps): JSX.Element;
