"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillHex({ look, ...props }: FillHexProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="hex"
      color="var(--chart-4)"
      value={0.67}
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
