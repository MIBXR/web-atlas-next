"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiBar({ look, ...props }: ConfettiBarProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
