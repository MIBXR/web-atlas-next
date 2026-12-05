"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanBar({ look, ...props }: ScanBarProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="bar"
      color="var(--chart-5)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
