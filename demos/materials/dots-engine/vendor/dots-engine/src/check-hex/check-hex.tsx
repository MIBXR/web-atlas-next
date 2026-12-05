"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type CheckHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function CheckHex({ look, ...props }: CheckHexProps) {
  return (
    <DotMatrix
      pattern="check"
      lattice="hex"
      color="var(--chart-1)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
