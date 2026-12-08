"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type FormsHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function FormsHex({ look, ...props }: FormsHexProps) {
  return (
    <DotMatrix
      pattern="forms"
      lattice="hex"
      color="var(--chart-4)"
      look={{ dot: "triangle", ...look }}
      {...props}
    />
  );
}
