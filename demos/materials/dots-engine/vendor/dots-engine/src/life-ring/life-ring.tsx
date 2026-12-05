"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeRing({ look, ...props }: LifeRingProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
