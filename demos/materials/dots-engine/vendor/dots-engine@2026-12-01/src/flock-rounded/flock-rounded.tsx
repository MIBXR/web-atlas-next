"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockRounded({ look, ...props }: FlockRoundedProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
