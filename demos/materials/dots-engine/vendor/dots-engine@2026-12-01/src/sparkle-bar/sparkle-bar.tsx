"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleBar({ look, ...props }: SparkleBarProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
