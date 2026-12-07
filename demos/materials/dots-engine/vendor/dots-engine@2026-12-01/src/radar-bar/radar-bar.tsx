"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RadarBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RadarBar({ look, ...props }: RadarBarProps) {
  return (
    <DotMatrix
      pattern="radar"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
