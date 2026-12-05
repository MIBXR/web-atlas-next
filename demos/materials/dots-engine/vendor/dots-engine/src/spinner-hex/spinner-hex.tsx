"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SpinnerHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SpinnerHex({ look, ...props }: SpinnerHexProps) {
  return (
    <DotMatrix
      pattern="spinner"
      lattice="hex"
      color="var(--chart-5)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
