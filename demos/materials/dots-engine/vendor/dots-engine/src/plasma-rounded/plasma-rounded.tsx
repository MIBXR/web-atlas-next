"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaRounded({ look, ...props }: PlasmaRoundedProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
