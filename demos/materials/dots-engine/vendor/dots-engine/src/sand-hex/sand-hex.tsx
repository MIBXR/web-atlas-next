"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandHex({ look, ...props }: SandHexProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
