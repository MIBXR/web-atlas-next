"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossRing({ look, ...props }: CrossRingProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
