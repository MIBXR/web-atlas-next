"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixBar({ look, ...props }: HelixBarProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
