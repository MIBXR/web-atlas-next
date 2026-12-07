"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheBar({ look, ...props }: BreatheBarProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
