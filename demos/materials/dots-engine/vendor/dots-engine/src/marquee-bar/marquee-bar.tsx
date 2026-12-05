"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeBar({ look, ...props }: MarqueeBarProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="bar"
      color="var(--chart-5)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
