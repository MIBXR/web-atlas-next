"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type OrbitHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function OrbitHex({ look, ...props }: OrbitHexProps) {
  return (
    <DotMatrix
      pattern="orbit"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
