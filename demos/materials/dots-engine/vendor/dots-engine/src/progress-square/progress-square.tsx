"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressSquare({ look, ...props }: ProgressSquareProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="square"
      color="var(--chart-2)"
      value={0.84}
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
