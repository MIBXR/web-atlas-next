"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleCircleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleCircle({ look, ...props }: RippleCircleProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="circle"
      color="var(--chart-5)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
