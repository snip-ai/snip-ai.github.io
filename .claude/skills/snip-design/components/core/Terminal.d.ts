import * as React from "react";

export interface TerminalProps {
  /** Title-bar label. @default "zsh" */
  title?: string;
  /** Show macOS traffic-light dots. @default true */
  lights?: boolean;
  /** Optional coral prompt glyph rendered before children (e.g. "$"). */
  prompt?: React.ReactNode;
  /** Body padding in px. @default 20 */
  padding?: number;
  /** Cap body height (px) and scroll. */
  maxHeight?: number;
  /** Pre-formatted terminal content — text, ASCII art, coloured spans. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * snip's signature dark terminal window. Renders box-drawing characters and ASCII bars verbatim.
 * @startingPoint section="Core" subtitle="Dark terminal window with chrome + monospace body" viewport="700x320"
 */
export function Terminal(props: TerminalProps): JSX.Element;
