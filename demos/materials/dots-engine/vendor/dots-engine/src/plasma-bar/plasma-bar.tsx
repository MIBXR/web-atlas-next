"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaBar({ look, ...props }: PlasmaBarProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
