"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpectrumCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpectrumCapsule({ look, ...props }: SpectrumCapsuleProps) {
  return (
    <DotMatrix
      pattern="spectrum"
      lattice="capsule"
      color="var(--chart-4)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
