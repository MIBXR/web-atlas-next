"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerRing({ look, ...props }: EqualizerRingProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
