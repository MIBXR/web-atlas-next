"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellCircle({ look, ...props }: SwellCircleProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
