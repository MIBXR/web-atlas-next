"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceBar({ look, ...props }: VoiceBarProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="bar"
      color="var(--chart-4)"
      value={0.57}
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
