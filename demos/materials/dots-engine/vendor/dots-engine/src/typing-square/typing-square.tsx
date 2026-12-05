"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingSquare({ look, ...props }: TypingSquareProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
