"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillBar({ look, ...props }: FillBarProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="bar"
      color="var(--chart-1)"
      value={0.5}
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
