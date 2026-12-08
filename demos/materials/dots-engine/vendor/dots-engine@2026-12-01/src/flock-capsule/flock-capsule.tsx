"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockCapsule({ look, ...props }: FlockCapsuleProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
