"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingCircle({ look, ...props }: TypingCircleProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="circle"
      color="var(--chart-3)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
