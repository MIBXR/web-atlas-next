"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckSquare({ look, ...props }: CheckSquareProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
