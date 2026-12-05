"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FlockHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FlockHex({ look, ...props }: FlockHexProps) {
  return (
    <DotMatrix
      pattern="flock"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
