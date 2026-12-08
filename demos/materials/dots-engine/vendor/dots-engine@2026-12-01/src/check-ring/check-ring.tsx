"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckRing({ look, ...props }: CheckRingProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
