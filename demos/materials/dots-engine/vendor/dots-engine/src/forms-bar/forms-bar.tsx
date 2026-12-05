"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsBar({ look, ...props }: FormsBarProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="bar"
      color="var(--chart-1)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
