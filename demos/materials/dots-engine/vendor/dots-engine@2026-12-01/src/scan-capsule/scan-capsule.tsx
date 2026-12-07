"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ScanCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ScanCapsule({ look, ...props }: ScanCapsuleProps) {
  return (
    <DotMatrix
      pattern="scan"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
