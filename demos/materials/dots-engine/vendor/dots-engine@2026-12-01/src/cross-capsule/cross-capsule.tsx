"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossCapsule({ look, ...props }: CrossCapsuleProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
