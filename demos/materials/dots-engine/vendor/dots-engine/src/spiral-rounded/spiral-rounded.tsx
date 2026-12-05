"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpiralRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpiralRounded({ look, ...props }: SpiralRoundedProps) {
  return (
    <DotMatrix
      pattern="spiral"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
