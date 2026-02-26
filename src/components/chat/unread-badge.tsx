"use client";

import { Badge } from "@/components/ui/badge";

export function UnreadBadge({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <Badge
      variant="default"
      className="min-w-[20px] h-5 flex items-center justify-center rounded-full px-1.5 text-[10px] font-bold bg-indigo-600 hover:bg-indigo-600 text-white"
    >
      {count > 99 ? "99+" : count}
    </Badge>
  );
}
