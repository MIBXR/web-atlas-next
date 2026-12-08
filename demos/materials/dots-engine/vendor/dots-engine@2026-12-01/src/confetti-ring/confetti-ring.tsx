"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiRing({ look, ...props }: ConfettiRingProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="ring"
      color="var(--chart-5)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
