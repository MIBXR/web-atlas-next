"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerCapsule({ look, ...props }: SpinnerCapsuleProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="capsule"
      color="var(--chart-4)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
