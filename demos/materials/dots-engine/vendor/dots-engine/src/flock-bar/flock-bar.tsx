"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockBar({ look, ...props }: FlockBarProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
