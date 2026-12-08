"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingHex({ look, ...props }: ProgressRingHexProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="hex"
      color="var(--chart-1)"
      value={0.55}
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
