"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeHex({ look, ...props }: LifeHexProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
