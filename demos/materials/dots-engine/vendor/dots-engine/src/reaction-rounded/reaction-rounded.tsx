"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionRounded({ look, ...props }: ReactionRoundedProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
