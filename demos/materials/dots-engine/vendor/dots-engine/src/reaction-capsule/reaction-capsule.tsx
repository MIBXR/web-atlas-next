"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionCapsule({ look, ...props }: ReactionCapsuleProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="capsule"
      color="var(--chart-1)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
