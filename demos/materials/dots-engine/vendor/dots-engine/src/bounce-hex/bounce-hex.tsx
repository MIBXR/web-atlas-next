"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceHex({ look, ...props }: BounceHexProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
