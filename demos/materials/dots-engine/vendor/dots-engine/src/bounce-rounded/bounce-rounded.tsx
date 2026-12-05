"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceRounded({ look, ...props }: BounceRoundedProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="rounded"
      color="var(--chart-4)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
