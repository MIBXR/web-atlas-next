"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceRing({ look, ...props }: BounceRingProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
