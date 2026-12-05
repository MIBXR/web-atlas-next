"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainSquare({ look, ...props }: RainSquareProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
