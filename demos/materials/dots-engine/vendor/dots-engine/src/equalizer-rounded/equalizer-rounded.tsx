"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerRounded({ look, ...props }: EqualizerRoundedProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
