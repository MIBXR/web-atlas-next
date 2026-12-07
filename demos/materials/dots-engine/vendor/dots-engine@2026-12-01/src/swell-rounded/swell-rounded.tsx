"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellRounded({ look, ...props }: SwellRoundedProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
