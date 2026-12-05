"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeSquare({ look, ...props }: SnakeSquareProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
