"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandCircle({ look, ...props }: SandCircleProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
