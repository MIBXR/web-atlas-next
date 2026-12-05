"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitRounded({ look, ...props }: OrbitRoundedProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
