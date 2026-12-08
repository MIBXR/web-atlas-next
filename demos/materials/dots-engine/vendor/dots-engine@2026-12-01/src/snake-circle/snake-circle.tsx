"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeCircle({ look, ...props }: SnakeCircleProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="circle"
      color="var(--chart-1)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
