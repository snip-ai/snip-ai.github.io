import * as React from "react";

export interface StatCardProps {
  /** Headline metric value, e.g. "2.3M". */
  value: React.ReactNode;
  /** Caption under the value, e.g. "Tokens saved". */
  label: React.ReactNode;
  /** Optional small note below. */
  footnote?: React.ReactNode;
  /** 0..1 — draws a thin progress bar. */
  bar?: number;
  /** Crab-red value + bar. @default false */
  accent?: boolean;
  /** @default "left" */
  align?: "left" | "center";
  style?: React.CSSProperties;
}

/** Headline metric card for savings dashboards (tokens saved, commands filtered, avg savings). */
export function StatCard(props: StatCardProps): JSX.Element;
