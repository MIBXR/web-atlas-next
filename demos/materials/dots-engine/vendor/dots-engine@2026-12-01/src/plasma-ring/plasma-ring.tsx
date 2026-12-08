"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaRing({ look, ...props }: PlasmaRingProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
