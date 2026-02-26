"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineIndicator } from "./online-indicator";
import { UnreadBadge } from "./unread-badge";
import { formatSidebarTime } from "@/lib/format-time";
import { cn } from "@/lib/utils";
import { Users } from "lucide-react";

interface ConversationItemProps {
  id: string;
  name: string;
  imageUrl?: string;
  isGroup: boolean;
  isOnline?: boolean;
  lastMessage?: string;
  lastMessageTime?: number;
  unreadCount: number;
  isActive: boolean;
  onClick: () => void;
}

export function ConversationItem({
  name,
  imageUrl,
  isGroup,
  isOnline,
  lastMessage,
  lastMessageTime,
  unreadCount,
  isActive,
  onClick,
}: ConversationItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left group relative",
        isActive
          ? "bg-white/10 shadow-[inset_0_0_20px_rgba(255,255,255,0.05)] border border-white/10"
          : "hover:bg-white/5 border border-transparent"
      )}
    >
      {/* Active Indicator Line */}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan-500 rounded-r-full" />
      )}

      <div className="relative flex-shrink-0 ml-1">
        {isGroup ? (
          <div className="h-12 w-12 rounded-full bg-gradient-to-br from-cyan-500 to-teal-500 flex items-center justify-center ring-2 ring-zinc-900 group-hover:ring-cyan-500/50 transition-all shadow-sm">
            <Users className="h-6 w-6 text-white" />
          </div>
        ) : (
          <Avatar className="h-12 w-12 ring-2 ring-zinc-900 group-hover:ring-cyan-500/50 transition-all shadow-sm">
            <AvatarImage src={imageUrl} />
            <AvatarFallback className="bg-zinc-800 text-zinc-300 text-sm font-medium">
              {name?.charAt(0)?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
        )}
        {!isGroup && isOnline !== undefined && (
          <OnlineIndicator
            isOnline={isOnline}
            className="absolute -bottom-0.5 -right-0.5 ring-2 ring-zinc-900"
          />
        )}
      </div>

      <div className="flex-1 min-w-0 pr-1">
        <div className="flex items-center justify-between gap-2">
          <p className={cn("font-medium text-sm truncate transition-colors", 
            isActive ? "text-cyan-400" : "text-zinc-200 group-hover:text-cyan-300",
            unreadCount > 0 && "font-bold text-white")}>
            {name}
          </p>
          {lastMessageTime && (
            <span className="text-[11px] text-zinc-500 flex-shrink-0">
              {formatSidebarTime(lastMessageTime)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className={cn(
            "text-xs truncate transition-colors",
            unreadCount > 0 ? "text-zinc-200 font-medium" : "text-zinc-400"
          )}>
            {lastMessage ?? "No messages yet"}
          </p>
          <UnreadBadge count={unreadCount} />
        </div>
      </div>
    </button>
  );
}
