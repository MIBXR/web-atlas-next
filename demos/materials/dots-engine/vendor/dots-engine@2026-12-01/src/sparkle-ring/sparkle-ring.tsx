"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleRing({ look, ...props }: SparkleRingProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
