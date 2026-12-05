"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckCapsule({ look, ...props }: CheckCapsuleProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
