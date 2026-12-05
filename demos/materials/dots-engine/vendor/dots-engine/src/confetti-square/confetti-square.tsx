"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiSquare({ look, ...props }: ConfettiSquareProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="square"
      color="var(--chart-1)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
