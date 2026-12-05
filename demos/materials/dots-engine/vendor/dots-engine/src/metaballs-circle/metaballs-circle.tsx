"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsCircle({ look, ...props }: MetaballsCircleProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
