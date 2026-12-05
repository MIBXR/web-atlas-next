"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandSquare({ look, ...props }: SandSquareProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
