"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionBar({ look, ...props }: ReactionBarProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
