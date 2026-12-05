"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingBar({ look, ...props }: TypingBarProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="bar"
      color="var(--chart-5)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
