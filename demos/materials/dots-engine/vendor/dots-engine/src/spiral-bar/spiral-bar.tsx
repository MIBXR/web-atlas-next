"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpiralBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpiralBar({ look, ...props }: SpiralBarProps) {
  return (
    <DotMatrix
      pattern="spiral"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
