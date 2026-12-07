"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeRounded({ look, ...props }: SnakeRoundedProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
