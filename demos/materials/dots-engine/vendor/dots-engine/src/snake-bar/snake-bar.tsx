"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeBar({ look, ...props }: SnakeBarProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
