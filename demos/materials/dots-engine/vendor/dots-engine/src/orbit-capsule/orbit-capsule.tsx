"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitCapsule({ look, ...props }: OrbitCapsuleProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
