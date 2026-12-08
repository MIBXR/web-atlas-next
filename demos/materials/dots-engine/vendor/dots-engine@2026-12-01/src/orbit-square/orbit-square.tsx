"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitSquare({ look, ...props }: OrbitSquareProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="square"
      color="var(--chart-1)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
