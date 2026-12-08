"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsRing({ look, ...props }: MetaballsRingProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
