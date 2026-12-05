"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsCircle({ look, ...props }: FormsCircleProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="circle"
      color="var(--chart-4)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
