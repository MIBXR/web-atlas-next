"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixCapsule({ look, ...props }: HelixCapsuleProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
