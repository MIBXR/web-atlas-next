"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossHex({ look, ...props }: CrossHexProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
