"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheCapsule({ look, ...props }: BreatheCapsuleProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
