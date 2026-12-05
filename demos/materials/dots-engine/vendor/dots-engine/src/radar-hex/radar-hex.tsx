"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarHex({ look, ...props }: RadarHexProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
