"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { ConversationItem } from "./conversation-item";
import { UserSearch } from "./user-search";
import { GroupCreateDialog } from "./group-create-dialog";
import { EmptyState } from "./empty-state";
import { useRouter, useParams } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserButton } from "@clerk/nextjs";
import { MessageSquarePlus, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [showSearch, setShowSearch] = useState(false);
  const conversations = useQuery(api.conversations.list) ?? [];
  const router = useRouter();
  const params = useParams();
  const activeConversationId = params?.conversationId as string | undefined;

  return (
    <div className="flex flex-col h-full bg-transparent border-r border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-transparent z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 text-white shadow-sm">
            <MessageSquarePlus className="h-4 w-4" />
          </div>
          <h1 className="font-bold text-xl text-white tracking-tight font-display">
            Messages
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className={cn(
              "p-2 rounded-full transition-all duration-200",
              showSearch
                ? "bg-cyan-500/20 text-cyan-400"
                : "text-zinc-400 hover:bg-white/10 hover:text-white"
            )}
            title="Search users"
          >
            <Search className="h-4 w-4" />
          </button>
          <GroupCreateDialog />
          <UserButton
            appearance={{
              elements: {
                avatarBox: "h-8 w-8 ring-1 ring-white/20 hover:ring-cyan-400 transition-all shadow-[0_0_10px_rgba(6,182,212,0.3)]",
              },
            }}
          />
        </div>
      </div>

      {/* Content */}
      {showSearch ? (
        <UserSearch onSelect={() => setShowSearch(false)} />
      ) : (
        <ScrollArea className="flex-1">
          {conversations.length === 0 ? (
            <EmptyState type="no-conversations" />
          ) : (
            <div className="p-3 space-y-1 content-start">
              {conversations.map((conv) => {
                if (!conv) return null;

                const name = conv.isGroup
                  ? conv.groupName ?? "Group"
                  : conv.otherParticipants?.[0]?.name ?? "Unknown";

                const imageUrl = conv.isGroup
                  ? undefined
                  : conv.otherParticipants?.[0]?.imageUrl;

                const isOnline = conv.isGroup
                  ? undefined
                  : conv.otherParticipants?.[0]?.isOnline;

                const lastMessagePreview = conv.lastMessage
                  ? conv.lastMessage.isDeleted
                    ? "This message was deleted"
                    : conv.lastMessage.body
                  : undefined;

                return (
                  <ConversationItem
                    key={conv._id}
                    id={conv._id}
                    name={name}
                    imageUrl={imageUrl}
                    isGroup={conv.isGroup}
                    isOnline={isOnline}
                    lastMessage={lastMessagePreview}
                    lastMessageTime={conv.lastMessageTime}
                    unreadCount={conv.unreadCount}
                    isActive={activeConversationId === conv._id}
                    onClick={() => router.push(`/chat/${conv._id}`)}
                  />
                );
              })}
            </div>
          )}
        </ScrollArea>
      )}
    </div>
  );
}
