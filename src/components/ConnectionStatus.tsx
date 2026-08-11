"use client";

import { useMedicines } from "@/hooks/useMedicines";

export function ConnectionStatus() {
  const { connected } = useMedicines();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-zinc-500 hidden sm:inline-block">
        {connected ? "Connected to Network" : "Connecting..."}
      </span>
      <div className="relative flex h-3 w-3">
        {connected && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
        )}
        <span className={`relative inline-flex rounded-full h-3 w-3 ${connected ? 'bg-teal-500' : 'bg-zinc-300 dark:bg-zinc-600'}`}></span>
      </div>
    </div>
  );
}
