"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceCircle({ look, ...props }: VoiceCircleProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="circle"
      color="var(--chart-2)"
      value={0.39}
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
