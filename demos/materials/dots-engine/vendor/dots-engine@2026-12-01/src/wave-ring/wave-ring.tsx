"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveRing({ look, ...props }: WaveRingProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
