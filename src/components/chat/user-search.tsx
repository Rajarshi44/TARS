"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineIndicator } from "./online-indicator";
import { EmptyState } from "./empty-state";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Id } from "../../../convex/_generated/dataModel";
import { ScrollArea } from "@/components/ui/scroll-area";

export function UserSearch({ onSelect }: { onSelect?: () => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const allUsers = useQuery(api.users.list) ?? [];
  const searchResults = useQuery(
    api.users.search,
    searchTerm.length >= 1 ? { searchTerm } : "skip"
  );
  const createOrGet = useMutation(api.conversations.createOrGet);
  const router = useRouter();

  const users = searchTerm.length >= 1 ? (searchResults ?? []) : allUsers;

  const handleUserClick = async (userId: Id<"users">) => {
    const conversationId = await createOrGet({ otherUserId: userId });
    router.push(`/chat/${conversationId}`);
    onSelect?.();
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      <div className="p-4 border-b border-white/10">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-cyan-400 transition-colors" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-8 bg-black/30 border-white/10 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-cyan-500/50 focus-visible:border-cyan-500 rounded-full h-10 transition-all shadow-sm"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        {users.length === 0 ? (
          <EmptyState type="no-results" />
        ) : (
          <div className="p-2 space-y-1">
            {users.map((user) => (
              <button
                key={user._id}
                onClick={() => handleUserClick(user._id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all duration-200 text-left group"
              >
                <div className="relative">
                  <Avatar className="h-11 w-11 ring-1 ring-white/10 group-hover:ring-cyan-500/50 transition-all shadow-sm">
                    <AvatarImage src={user.imageUrl} />
                    <AvatarFallback className="bg-zinc-800 text-zinc-300 text-sm font-medium">
                      {user.name?.charAt(0)?.toUpperCase() ?? "?"}
                    </AvatarFallback>
                  </Avatar>
                  <OnlineIndicator
                     isOnline={user.isOnline}
                     className="absolute -bottom-0.5 -right-0.5 ring-2 ring-zinc-900"
                   />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate text-zinc-200 group-hover:text-cyan-300 transition-colors">{user.name}</p>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">
                    {user.email ?? ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
