import * as React from "react";

export interface ButtonProps {
  /** Visual style. @default "primary" */
  variant?: "primary" | "secondary" | "outline" | "ghost";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Icon node rendered before the label */
  iconLeft?: React.ReactNode;
  /** Icon node rendered after the label */
  iconRight?: React.ReactNode;
  /** Stretch to fill container width. @default false */
  fullWidth?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  /** Render as an anchor instead of a button */
  href?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * Primary action control for snip surfaces — monospace label, square-ish radius.
 * @startingPoint section="Core" subtitle="Crab-red CTA + slate / ghost variants" viewport="700x180"
 */
export function Button(props: ButtonProps): JSX.Element;
