"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseRing({ look, ...props }: PulseRingProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
