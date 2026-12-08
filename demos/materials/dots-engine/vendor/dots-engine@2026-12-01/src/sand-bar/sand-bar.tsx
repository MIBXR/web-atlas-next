"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandBar({ look, ...props }: SandBarProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
