"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleRing({ look, ...props }: RippleRingProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="ring"
      color="var(--chart-1)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
