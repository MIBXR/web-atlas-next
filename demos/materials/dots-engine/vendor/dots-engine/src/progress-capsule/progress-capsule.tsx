"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressCapsule({ look, ...props }: ProgressCapsuleProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="capsule"
      color="var(--chart-4)"
      value={0.52}
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
