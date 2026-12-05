"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainRounded({ look, ...props }: RainRoundedProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
