"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellBar({ look, ...props }: SwellBarProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="bar"
      color="var(--chart-5)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
