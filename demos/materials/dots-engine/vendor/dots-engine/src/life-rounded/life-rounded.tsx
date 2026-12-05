"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeRounded({ look, ...props }: LifeRoundedProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
