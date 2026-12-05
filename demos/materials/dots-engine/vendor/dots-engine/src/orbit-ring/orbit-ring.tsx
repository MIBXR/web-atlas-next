"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitRing({ look, ...props }: OrbitRingProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
