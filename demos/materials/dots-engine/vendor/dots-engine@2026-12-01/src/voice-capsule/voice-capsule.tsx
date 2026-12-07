"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type VoiceCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function VoiceCapsule({ look, ...props }: VoiceCapsuleProps) {
  return (
    <DotMatrix
      pattern="voice"
      lattice="capsule"
      color="var(--chart-1)"
      value={0.4}
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
