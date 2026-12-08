"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleRoundedProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleRounded({ look, ...props }: RippleRoundedProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="rounded"
      color="var(--chart-3)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
