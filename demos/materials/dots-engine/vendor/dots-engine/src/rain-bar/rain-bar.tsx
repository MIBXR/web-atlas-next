"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainBar({ look, ...props }: RainBarProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="bar"
      color="var(--chart-2)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
