"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SparkleCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SparkleCapsule({ look, ...props }: SparkleCapsuleProps) {
  return (
    <DotMatrix
      pattern="sparkle"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
