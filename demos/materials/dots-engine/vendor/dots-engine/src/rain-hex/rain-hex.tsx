"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainHex({ look, ...props }: RainHexProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
