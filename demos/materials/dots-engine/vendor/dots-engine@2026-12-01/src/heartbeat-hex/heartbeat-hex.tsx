"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatHexProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatHex({ look, ...props }: HeartbeatHexProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="hex"
      color="var(--chart-3)"
      look={{ dot: "square", ...look }}
      {...props}
    />
  );
}
