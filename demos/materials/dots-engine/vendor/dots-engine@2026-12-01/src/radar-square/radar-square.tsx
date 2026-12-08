"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarSquare({ look, ...props }: RadarSquareProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="square"
      color="var(--chart-1)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
