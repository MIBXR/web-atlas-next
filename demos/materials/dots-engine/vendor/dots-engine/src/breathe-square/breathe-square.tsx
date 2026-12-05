"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheSquare({ look, ...props }: BreatheSquareProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
