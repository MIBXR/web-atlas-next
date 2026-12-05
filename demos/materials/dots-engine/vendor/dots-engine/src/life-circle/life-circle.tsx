"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeCircle({ look, ...props }: LifeCircleProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="circle"
      color="var(--chart-4)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
