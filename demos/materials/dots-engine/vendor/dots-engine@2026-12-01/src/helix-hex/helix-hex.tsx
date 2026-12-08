"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HelixHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HelixHex({ look, ...props }: HelixHexProps) {
  return (
    <DotMatrix
      pattern="helix"
      lattice="hex"
      color="var(--chart-2)"
      look={{ dot: "plus", ...look }}
      {...props}
    />
  );
}
