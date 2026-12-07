"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillCapsule({ look, ...props }: FillCapsuleProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="capsule"
      color="var(--chart-3)"
      value={0.83}
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
