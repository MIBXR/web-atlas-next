"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerBar({ look, ...props }: SpinnerBarProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
