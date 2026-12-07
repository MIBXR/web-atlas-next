"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumBar({ look, ...props }: SpectrumBarProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
