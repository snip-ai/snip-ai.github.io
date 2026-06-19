import * as React from "react";

export interface CommandLineProps {
  /** The shell command to display and copy. */
  command: string;
  /** Prompt glyph. @default "$" */
  prompt?: string;
  /** @default "ink" */
  theme?: "ink" | "paper";
  /** Show the copy button. @default true */
  copyable?: boolean;
  style?: React.CSSProperties;
}

/** Copyable single-line install/usage command block with a coral prompt glyph. */
export function CommandLine(props: CommandLineProps): JSX.Element;
