"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type EqualizerCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function EqualizerCapsule({ look, ...props }: EqualizerCapsuleProps) {
  return (
    <DotMatrix
      pattern="equalizer"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
