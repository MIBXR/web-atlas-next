"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceBar({ look, ...props }: BounceBarProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
