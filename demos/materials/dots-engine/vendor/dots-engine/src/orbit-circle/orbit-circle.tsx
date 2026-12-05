"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitCircle({ look, ...props }: OrbitCircleProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="circle"
      color="var(--chart-4)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
