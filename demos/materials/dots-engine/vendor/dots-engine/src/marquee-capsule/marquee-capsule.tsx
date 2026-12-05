"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MarqueeCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MarqueeCapsule({ look, ...props }: MarqueeCapsuleProps) {
  return (
    <DotMatrix
      pattern="marquee"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
