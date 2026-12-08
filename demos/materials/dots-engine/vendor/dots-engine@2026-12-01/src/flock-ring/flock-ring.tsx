"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockRing({ look, ...props }: FlockRingProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
