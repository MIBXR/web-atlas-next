"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type PlasmaCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function PlasmaCapsule({ look, ...props }: PlasmaCapsuleProps) {
  return (
    <DotMatrix
      pattern="plasma"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
