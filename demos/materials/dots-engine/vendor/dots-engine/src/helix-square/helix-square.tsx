"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixSquare({ look, ...props }: HelixSquareProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="square"
      color="var(--chart-4)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
