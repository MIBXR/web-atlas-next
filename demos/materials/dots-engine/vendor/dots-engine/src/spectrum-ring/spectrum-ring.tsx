"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumRing({ look, ...props }: SpectrumRingProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="ring"
      color="var(--chart-1)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
