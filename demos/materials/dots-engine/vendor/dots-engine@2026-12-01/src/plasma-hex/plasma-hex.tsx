"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaHex({ look, ...props }: PlasmaHexProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
