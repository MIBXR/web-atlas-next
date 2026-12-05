"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitBar({ look, ...props }: OrbitBarProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
