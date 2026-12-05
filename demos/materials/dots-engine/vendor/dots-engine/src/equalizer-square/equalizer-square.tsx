"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerSquare({ look, ...props }: EqualizerSquareProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
