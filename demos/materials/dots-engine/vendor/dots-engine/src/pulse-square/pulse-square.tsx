"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseSquare({ look, ...props }: PulseSquareProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="square"
      color="var(--chart-3)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
