"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseBar({ look, ...props }: PulseBarProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
