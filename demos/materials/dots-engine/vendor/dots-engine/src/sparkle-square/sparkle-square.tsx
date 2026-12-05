"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleSquare({ look, ...props }: SparkleSquareProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
