"use client";

import type { ComponentProps } from "react";

import { DotMatrix } from "../dot-matrix/dot-matrix";

type HeartbeatCapsuleProps = Omit<ComponentProps<typeof DotMatrix>, "pattern" | "lattice">;

export function HeartbeatCapsule({ look, ...props }: HeartbeatCapsuleProps) {
  return (
    <DotMatrix
      pattern="heartbeat"
      lattice="capsule"
      color="var(--chart-2)"
      look={{ dot: "star", ...look }}
      {...props}
    />
  );
}
