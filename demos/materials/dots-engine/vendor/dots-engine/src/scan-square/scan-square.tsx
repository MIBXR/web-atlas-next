"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanSquare({ look, ...props }: ScanSquareProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
