"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ReactionHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ReactionHex({ look, ...props }: ReactionHexProps) {
  return (
    <DotMatrix
      pattern="reaction"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
