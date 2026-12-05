"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerBar({ look, ...props }: EqualizerBarProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
