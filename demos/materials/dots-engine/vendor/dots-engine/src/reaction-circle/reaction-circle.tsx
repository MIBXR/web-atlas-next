"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionCircle({ look, ...props }: ReactionCircleProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="circle"
      color="var(--chart-2)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
