import * as React from "react";

export interface CalloutProps {
  /** @default "note" */
  variant?: "note" | "tip" | "warning" | "danger";
  /** Override the default uppercase label (NOTE / TIP / …). */
  title?: React.ReactNode;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/** Documentation admonition block — note / tip / warning / danger — for wiki-style pages. */
export function Callout(props: CalloutProps): JSX.Element;
