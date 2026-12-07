"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CrossBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CrossBar({ look, ...props }: CrossBarProps) {
  return (
    <DotMatrix
      pattern="cross"
      lattice="bar"
      color="var(--chart-4)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
