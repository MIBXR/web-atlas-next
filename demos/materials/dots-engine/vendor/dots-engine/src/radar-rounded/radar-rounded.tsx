"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarRounded({ look, ...props }: RadarRoundedProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
