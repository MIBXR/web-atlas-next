"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiRounded({ look, ...props }: ConfettiRoundedProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="rounded"
      color="var(--chart-2)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
