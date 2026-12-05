"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FillCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FillCircle({ look, ...props }: FillCircleProps) {
  return (
    <DotMatrix
      pattern="fill"
      lattice="circle"
      color="var(--chart-4)"
      value={0.82}
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
