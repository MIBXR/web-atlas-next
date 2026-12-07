"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheRing({ look, ...props }: BreatheRingProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
