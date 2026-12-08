"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanRing({ look, ...props }: ScanRingProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
