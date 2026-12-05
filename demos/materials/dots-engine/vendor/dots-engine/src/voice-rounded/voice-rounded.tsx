"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceRounded({ look, ...props }: VoiceRoundedProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="rounded"
      color="var(--chart-5)"
      value={0.56}
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
