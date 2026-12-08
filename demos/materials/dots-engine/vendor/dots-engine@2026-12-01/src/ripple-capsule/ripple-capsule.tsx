"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleCapsule({ look, ...props }: RippleCapsuleProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="capsule"
      color="var(--chart-4)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
