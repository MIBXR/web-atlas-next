"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsRounded({ look, ...props }: MetaballsRoundedProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
