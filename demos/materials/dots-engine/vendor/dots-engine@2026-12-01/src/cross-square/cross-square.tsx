"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossSquare({ look, ...props }: CrossSquareProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
