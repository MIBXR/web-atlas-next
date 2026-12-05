"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanCircle({ look, ...props }: ScanCircleProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
