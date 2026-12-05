"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type LifeCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function LifeCapsule({ look, ...props }: LifeCapsuleProps) {
  return (
    <DotMatrix
      pattern="life"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
