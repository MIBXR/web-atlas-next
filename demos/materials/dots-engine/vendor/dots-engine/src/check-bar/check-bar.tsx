"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckBarProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckBar({ look, ...props }: CheckBarProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="bar"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
