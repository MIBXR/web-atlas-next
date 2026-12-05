"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleBar({ look, ...props }: RippleBarProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
