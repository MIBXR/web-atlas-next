"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleHex({ look, ...props }: SparkleHexProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
