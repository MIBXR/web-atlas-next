"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatSquareProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatSquare({ look, ...props }: HeartbeatSquareProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="square"
      color="var(--chart-5)"
      look={{ dot: "diamond", ...look }}
      {...props}
    />
  );
}
