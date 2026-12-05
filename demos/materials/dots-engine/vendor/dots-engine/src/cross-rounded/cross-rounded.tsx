"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossRounded({ look, ...props }: CrossRoundedProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
