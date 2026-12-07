"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type WaveCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function WaveCapsule({ look, ...props }: WaveCapsuleProps) {
  return (
    <DotMatrix
      pattern="wave"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
