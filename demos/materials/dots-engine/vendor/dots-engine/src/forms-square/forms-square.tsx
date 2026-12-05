"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsSquare({ look, ...props }: FormsSquareProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="square"
      color="var(--chart-1)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
