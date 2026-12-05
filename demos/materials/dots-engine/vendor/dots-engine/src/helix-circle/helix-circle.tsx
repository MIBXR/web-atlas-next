"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixCircle({ look, ...props }: HelixCircleProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="circle"
      color="var(--chart-2)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
