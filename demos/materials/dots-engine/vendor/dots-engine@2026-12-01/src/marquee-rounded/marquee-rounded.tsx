"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeRounded({ look, ...props }: MarqueeRoundedProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
