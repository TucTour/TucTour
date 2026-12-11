"use client";

import { useActionState, type ReactNode } from "react";
import { Button } from "@/components/hybrid/ui";
import { curate, type Op } from "./actions";

export function ActionForm({ placeId, op, label, primary, children }: { placeId: number; op: Op; label: string; primary?: boolean; children?: ReactNode }) {
  const [error, action, pending] = useActionState(curate.bind(null, placeId, op), "");
  return (
    <form action={action} className="space-y-2">
      {children}
      <Button type="submit" variant={primary ? "primary" : "ghost"} disabled={pending}>
        {label}
      </Button>
      {error && (
        <p role="alert" className="font-semibold text-urucum">
          {error}
        </p>
      )}
    </form>
  );
}
