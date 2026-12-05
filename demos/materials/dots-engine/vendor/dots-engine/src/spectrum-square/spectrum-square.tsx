"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumSquare({ look, ...props }: SpectrumSquareProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="square"
      color="var(--chart-2)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
