"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionRing({ look, ...props }: ReactionRingProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="ring"
      color="var(--chart-3)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
