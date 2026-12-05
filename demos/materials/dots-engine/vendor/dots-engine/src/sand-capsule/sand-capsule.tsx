"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SandCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SandCapsule({ look, ...props }: SandCapsuleProps) {
  return (
    <DotMatrix
      pattern="sand"
      lattice="capsule"
      color="var(--chart-4)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
