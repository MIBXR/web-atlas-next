"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandRounded({ look, ...props }: SandRoundedProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
