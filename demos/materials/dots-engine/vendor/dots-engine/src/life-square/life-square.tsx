"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeSquare({ look, ...props }: LifeSquareProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="square"
      color="var(--chart-1)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
