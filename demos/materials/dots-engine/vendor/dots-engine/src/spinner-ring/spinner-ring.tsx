"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerRing({ look, ...props }: SpinnerRingProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="ring"
      color="var(--chart-1)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
