"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressRingCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressRingCapsule({ look, ...props }: ProgressRingCapsuleProps) {
  return (
    <DotMatrix
      pattern="progressRing"
      lattice="capsule"
      color="var(--chart-5)"
      value={0.71}
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
