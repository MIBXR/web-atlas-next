"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveHex({ look, ...props }: WaveHexProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
