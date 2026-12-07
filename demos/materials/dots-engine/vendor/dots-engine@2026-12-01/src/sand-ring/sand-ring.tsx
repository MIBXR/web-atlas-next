"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandRing({ look, ...props }: SandRingProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="ring"
      color="var(--chart-1)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
