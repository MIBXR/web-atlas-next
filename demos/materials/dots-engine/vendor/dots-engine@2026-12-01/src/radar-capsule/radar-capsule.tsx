"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarCapsule({ look, ...props }: RadarCapsuleProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
