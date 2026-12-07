"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type SwellSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function SwellSquare({ look, ...props }: SwellSquareProps) {
  return (
    <DotMatrix
      pattern="swell"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "dash", ...look }}
      {...props}
    />
  );
}
