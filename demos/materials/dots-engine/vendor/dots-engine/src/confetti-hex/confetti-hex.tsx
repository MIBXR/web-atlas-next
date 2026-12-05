"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiHex({ look, ...props }: ConfettiHexProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
