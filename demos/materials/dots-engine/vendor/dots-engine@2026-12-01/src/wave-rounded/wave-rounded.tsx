"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveRounded({ look, ...props }: WaveRoundedProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
