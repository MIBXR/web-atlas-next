"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type ProgressHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function ProgressHex({ look, ...props }: ProgressHexProps) {
  return (
    <DotMatrix
      pattern="progress"
      lattice="hex"
      color="var(--chart-5)"
      value={0.36}
      look={{ dot: "round", ...look }}
      {...props}
    />
  );
}
