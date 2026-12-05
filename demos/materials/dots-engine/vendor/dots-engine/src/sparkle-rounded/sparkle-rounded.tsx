"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleRounded({ look, ...props }: SparkleRoundedProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
