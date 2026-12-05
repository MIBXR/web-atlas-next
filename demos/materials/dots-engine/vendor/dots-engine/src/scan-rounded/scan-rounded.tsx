"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanRounded({ look, ...props }: ScanRoundedProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
