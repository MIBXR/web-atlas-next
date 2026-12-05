"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type TypingCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function TypingCapsule({ look, ...props }: TypingCapsuleProps) {
  return (
    <DotMatrix
      pattern="typing"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
