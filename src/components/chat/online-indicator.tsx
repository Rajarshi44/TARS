import { cn } from "@/lib/utils";

interface OnlineIndicatorProps {
  isOnline: boolean;
  className?: string;
  size?: "sm" | "md";
}

export function OnlineIndicator({
  isOnline,
  className,
  size = "sm",
}: OnlineIndicatorProps) {
  return (
    <span
      className={cn(
        "rounded-full border-2 border-background block",
        isOnline ? "bg-emerald-500" : "bg-gray-400",
        size === "sm" ? "w-2.5 h-2.5" : "w-3.5 h-3.5",
        className
      )}
    />
  );
}
