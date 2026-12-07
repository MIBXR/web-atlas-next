"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PulseCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PulseCapsule({ look, ...props }: PulseCapsuleProps) {
  return (
    <DotMatrix
      pattern="pulse"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
