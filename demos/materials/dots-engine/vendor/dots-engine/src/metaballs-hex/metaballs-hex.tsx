"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type MetaballsHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function MetaballsHex({ look, ...props }: MetaballsHexProps) {
  return (
    <DotMatrix
      pattern="metaballs"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
