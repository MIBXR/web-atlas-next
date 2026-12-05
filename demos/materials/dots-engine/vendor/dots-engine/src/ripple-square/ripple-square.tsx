"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleSquare({ look, ...props }: RippleSquareProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
