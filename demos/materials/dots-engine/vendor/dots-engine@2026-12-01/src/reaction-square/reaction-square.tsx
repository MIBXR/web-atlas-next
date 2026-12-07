"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionSquare({ look, ...props }: ReactionSquareProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
