"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingRing({ look, ...props }: TypingRingProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="ring"
      color="var(--chart-4)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
