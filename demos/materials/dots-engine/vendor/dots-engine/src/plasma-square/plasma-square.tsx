"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaSquare({ look, ...props }: PlasmaSquareProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
