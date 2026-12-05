"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillRounded({ look, ...props }: FillRoundedProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="rounded"
      color="var(--chart-2)"
      value={0.49}
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
