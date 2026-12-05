"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsCapsule({ look, ...props }: MetaballsCapsuleProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
