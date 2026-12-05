"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumHex({ look, ...props }: SpectrumHexProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
