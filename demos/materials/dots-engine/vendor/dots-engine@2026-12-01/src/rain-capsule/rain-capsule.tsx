"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainCapsule({ look, ...props }: RainCapsuleProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="capsule"
      color="var(--chart-4)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
