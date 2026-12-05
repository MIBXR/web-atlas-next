"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellHex({ look, ...props }: SwellHexProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
