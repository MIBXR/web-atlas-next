"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ConfettiCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ConfettiCapsule({ look, ...props }: ConfettiCapsuleProps) {
  return (
    <DotMatrix
      pattern="confetti"
      lattice="capsule"
      color="var(--chart-3)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
