"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeBar({ look, ...props }: LifeBarProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
