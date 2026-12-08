"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type RippleHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function RippleHex({ look, ...props }: RippleHexProps) {
  return (
    <DotMatrix
      pattern="ripple"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "ring", ...look }}
      {...props}
    />
  );
}
