"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillSquare({ look, ...props }: FillSquareProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="square"
      color="var(--chart-1)"
      value={0.65}
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
