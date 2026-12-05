"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarRing({ look, ...props }: RadarRingProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
