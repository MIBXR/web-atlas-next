"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseRounded({ look, ...props }: PulseRoundedProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
