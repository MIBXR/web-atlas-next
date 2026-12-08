"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceRingProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceRing({ look, ...props }: VoiceRingProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="ring"
      color="var(--chart-3)"
      value={0.73}
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
