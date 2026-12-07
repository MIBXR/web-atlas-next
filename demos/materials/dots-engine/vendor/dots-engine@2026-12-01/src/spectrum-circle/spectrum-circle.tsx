"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumCircle({ look, ...props }: SpectrumCircleProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
