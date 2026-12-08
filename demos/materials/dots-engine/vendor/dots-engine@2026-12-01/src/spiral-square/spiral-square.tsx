"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpiralSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpiralSquare({ look, ...props }: SpiralSquareProps) {
  return (
    <DotMatrix
      pattern="spiral"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
