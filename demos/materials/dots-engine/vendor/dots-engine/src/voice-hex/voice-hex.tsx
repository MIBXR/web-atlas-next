"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceHex({ look, ...props }: VoiceHexProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="hex"
      color="var(--chart-2)"
      value={0.74}
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
