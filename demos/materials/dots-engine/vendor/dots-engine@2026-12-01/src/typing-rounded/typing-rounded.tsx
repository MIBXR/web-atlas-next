"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingRounded({ look, ...props }: TypingRoundedProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="rounded"
      color="var(--chart-1)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
