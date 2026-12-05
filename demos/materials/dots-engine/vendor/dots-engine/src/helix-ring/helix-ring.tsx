"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixRing({ look, ...props }: HelixRingProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
