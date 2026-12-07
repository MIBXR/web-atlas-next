"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SnakeCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SnakeCapsule({ look, ...props }: SnakeCapsuleProps) {
  return (
    <DotMatrix
      pattern="snake"
      lattice="capsule"
      color="var(--chart-5)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
