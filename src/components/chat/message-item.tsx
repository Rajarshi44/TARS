"use client";

import { cn } from "@/lib/utils";
import { formatMessageTime } from "@/lib/format-time";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Id } from "../../../convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FiMoreVertical, FiTrash2, FiSmile } from "react-icons/fi";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { motion } from "framer-motion";

const REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢"];

interface MessageItemProps {
  id: Id<"messages">;
  body: string;
  senderName: string;
  senderImage?: string;
  senderId: Id<"users">;
  currentUserId: Id<"users">;
  timestamp: number;
  isDeleted: boolean;
  reactions?: Array<{ emoji: string; users: Id<"users">[] }>;
  isGroup?: boolean;
}

export function MessageItem({
  id,
  body,
  senderName,
  senderImage,
  senderId,
  currentUserId,
  timestamp,
  isDeleted,
  reactions,
  isGroup,
}: MessageItemProps) {
  const isOwn = senderId === currentUserId;
  const deleteMessage = useMutation(api.messages.deleteMessage);
  const react = useMutation(api.messages.react);
  const [showReactions, setShowReactions] = useState(false);

  const handleDelete = async () => {
    await deleteMessage({ messageId: id });
  };

  const handleReaction = async (emoji: string) => {
    await react({ messageId: id, emoji });
    setShowReactions(false);
  };

  const reactionEntries = reactions
    ? reactions.filter((r) => r.users.length > 0).map((r) => [r.emoji, r.users] as const)
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layout
      className={cn(
        "group flex items-end gap-2 px-4 py-1",
        isOwn ? "flex-row-reverse" : "flex-row"
      )}
    >
      {!isOwn && (
        <Avatar className="h-8 w-8 flex-shrink-0 mb-1 ring-1 ring-white/10 shadow-sm">
          <AvatarImage src={senderImage} />
          <AvatarFallback className="text-xs bg-zinc-800 text-zinc-300">
            {senderName?.charAt(0)?.toUpperCase()}
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn("flex flex-col max-w-[85%]", isOwn ? "items-end" : "items-start")}>
        {!isOwn && isGroup && (
          <span className="text-[11px] text-cyan-400 mb-1 ml-1 font-medium tracking-wide">
            {senderName}
          </span>
        )}

        <div className="flex items-center gap-1.5 group/msg relative">
          {isOwn && !isDeleted && (
            <div className="flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 transition-opacity absolute right-full mr-2">
              <Popover open={showReactions} onOpenChange={setShowReactions}>
                <PopoverTrigger asChild>
                  <button className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-transparent hover:border-white/10 backdrop-blur-sm">
                    <FiSmile className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-1.5 flex gap-1 bg-zinc-900/90 backdrop-blur-xl border-white/10 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.5)]" side="top">
                  {REACTION_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleReaction(emoji)}
                      className="text-lg hover:bg-white/10 rounded-full h-8 w-8 flex items-center justify-center transition-transform hover:scale-125"
                    >
                      {emoji}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-transparent hover:border-white/10 backdrop-blur-sm">
                    <FiMoreVertical className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 bg-zinc-900/90 backdrop-blur-xl border-white/10 text-zinc-200 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-red-400 focus:text-red-300 focus:bg-red-500/20 cursor-pointer"
                  >
                    <FiTrash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          <div
            className={cn(
              "px-4 py-3 rounded-2xl text-sm leading-relaxed relative",
              isDeleted
                ? "bg-zinc-900/50 border border-white/5 text-zinc-500 italic backdrop-blur-sm"
                : isOwn
                  ? "bg-gradient-to-br from-cyan-500 to-teal-600 text-white rounded-br-none shadow-[0_4px_20px_rgba(6,182,212,0.25)] border border-cyan-400/20"
                  : "bg-zinc-800/60 backdrop-blur-md border border-white/10 text-zinc-100 rounded-bl-none shadow-sm"
            )}
          >
            {isDeleted ? "This message was deleted" : body}
          </div>

          {!isOwn && !isDeleted && (
            <div className="flex items-center gap-1 opacity-0 group-hover/msg:opacity-100 transition-opacity absolute left-full ml-2">
              <Popover open={showReactions} onOpenChange={setShowReactions}>
                <PopoverTrigger asChild>
                  <button className="p-1.5 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors border border-transparent hover:border-white/10 backdrop-blur-sm">
                    <FiSmile className="h-4 w-4" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-1.5 flex gap-1 bg-zinc-900/90 backdrop-blur-xl border-white/10 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.5)]" side="top">
                  {REACTION_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleReaction(emoji)}
                      className="text-lg hover:bg-white/10 rounded-full h-8 w-8 flex items-center justify-center transition-transform hover:scale-125"
                    >
                      {emoji}
                    </button>
                  ))}
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>

        {/* Reactions display */}
        {reactionEntries.length > 0 && (
          <div className={cn("flex flex-wrap gap-1 mt-1", isOwn ? "mr-1" : "ml-1")}>
            {reactionEntries.map(([emoji, users]) => {
              const hasReacted = users.includes(currentUserId);
              return (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs border transition-all duration-200 hover:scale-105 shadow-sm backdrop-blur-sm",
                    hasReacted
                      ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                      : "bg-white/5 border-white/10 hover:bg-white/10 text-zinc-300"
                  )}
                >
                  <span>{emoji}</span>
                  <span className={cn("font-medium", hasReacted ? "text-cyan-300" : "text-zinc-400")}>{users.length}</span>
                </button>
              );
            })}
          </div>
        )}

        <span className="text-[10px] text-zinc-500 mt-1 mx-1.5 tracking-wide">
           {formatMessageTime(timestamp)}
        </span>
      </div>
    </motion.div>
  );
}
