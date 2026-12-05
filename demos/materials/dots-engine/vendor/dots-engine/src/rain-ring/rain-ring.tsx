"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainRing({ look, ...props }: RainRingProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="ring"
      color="var(--chart-1)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
