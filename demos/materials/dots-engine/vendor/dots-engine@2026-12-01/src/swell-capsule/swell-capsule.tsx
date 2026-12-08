"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellCapsule({ look, ...props }: SwellCapsuleProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
