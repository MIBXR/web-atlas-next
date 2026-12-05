"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerHex({ look, ...props }: EqualizerHexProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
