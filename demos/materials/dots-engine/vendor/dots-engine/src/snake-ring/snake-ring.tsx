"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeRing({ look, ...props }: SnakeRingProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="ring"
      color="var(--chart-2)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
