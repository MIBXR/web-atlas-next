"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerSquare({ look, ...props }: SpinnerSquareProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
