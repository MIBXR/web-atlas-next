"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BreatheHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BreatheHex({ look, ...props }: BreatheHexProps) {
  return (
    <DotMatrix
      pattern="breathe"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
