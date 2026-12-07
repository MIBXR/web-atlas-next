"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseHex({ look, ...props }: PulseHexProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
