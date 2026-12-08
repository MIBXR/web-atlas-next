"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockSquare({ look, ...props }: FlockSquareProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
