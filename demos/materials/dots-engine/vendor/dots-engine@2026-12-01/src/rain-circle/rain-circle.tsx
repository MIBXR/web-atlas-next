"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RainCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RainCircle({ look, ...props }: RainCircleProps) {
  return (
    <DotMatrix
      pattern="rain"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
