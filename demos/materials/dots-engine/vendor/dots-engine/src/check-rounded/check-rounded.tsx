"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckRounded({ look, ...props }: CheckRoundedProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
