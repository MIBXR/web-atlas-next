"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceSquare({ look, ...props }: BounceSquareProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
