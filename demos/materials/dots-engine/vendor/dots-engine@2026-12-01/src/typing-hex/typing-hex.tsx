"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingHex({ look, ...props }: TypingHexProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
