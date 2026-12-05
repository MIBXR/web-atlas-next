"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpiralHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpiralHex({ look, ...props }: SpiralHexProps) {
  return (
    <DotMatrix
      pattern="spiral"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
