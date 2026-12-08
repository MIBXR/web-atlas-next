"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheRounded({ look, ...props }: BreatheRoundedProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
