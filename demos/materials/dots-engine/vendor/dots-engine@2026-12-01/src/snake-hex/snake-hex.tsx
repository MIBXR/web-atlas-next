"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeHex({ look, ...props }: SnakeHexProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
