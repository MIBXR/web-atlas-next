"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumRounded({ look, ...props }: SpectrumRoundedProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
