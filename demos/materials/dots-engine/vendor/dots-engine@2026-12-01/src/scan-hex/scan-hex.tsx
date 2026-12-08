"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanHex({ look, ...props }: ScanHexProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
