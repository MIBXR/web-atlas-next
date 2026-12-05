"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceSquare({ look, ...props }: VoiceSquareProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="square"
      color="var(--chart-4)"
      value={0.72}
      look={{ dot: "pixel", ...look }}
      {...props}
    />
  );
}
