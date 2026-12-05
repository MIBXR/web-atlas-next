"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsBar({ look, ...props }: MetaballsBarProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="bar"
      color="var(--chart-5)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
