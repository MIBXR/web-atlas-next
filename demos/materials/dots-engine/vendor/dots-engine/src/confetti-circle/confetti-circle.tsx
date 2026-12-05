"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiCircle({ look, ...props }: ConfettiCircleProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="circle"
      color="var(--chart-4)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
