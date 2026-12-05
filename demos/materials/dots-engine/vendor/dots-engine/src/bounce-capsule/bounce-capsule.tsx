"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type BounceCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function BounceCapsule({ look, ...props }: BounceCapsuleProps) {
  return (
    <DotMatrix
      pattern="bounce"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
