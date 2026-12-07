"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsSquare({ look, ...props }: MetaballsSquareProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
