import React from "react";
import { LavaLamp } from "@/components/layout/lava-lamp";

export function AuthSplit({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid w-full min-h-dvh grid-cols-1 lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
      <div className="hidden py-3 lg:flex">
        <div className="relative flex-1 overflow-hidden rounded-2xl">
          <LavaLamp />
        </div>
      </div>
    </div>
  );
}