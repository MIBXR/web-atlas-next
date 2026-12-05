"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixRounded({ look, ...props }: HelixRoundedProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="rounded"
      color="var(--chart-5)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
