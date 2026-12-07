"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerRounded({ look, ...props }: SpinnerRoundedProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
