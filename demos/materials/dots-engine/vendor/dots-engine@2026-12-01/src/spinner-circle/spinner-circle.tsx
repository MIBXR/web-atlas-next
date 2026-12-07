"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerCircle({ look, ...props }: SpinnerCircleProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
