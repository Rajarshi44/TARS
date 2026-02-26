"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { MessageItem } from "./message-item";
import { TypingIndicator } from "./typing-indicator";
import { EmptyState } from "./empty-state";
import { ChevronDown, Sparkles } from "lucide-react";

interface MessageListProps {
  conversationId: Id<"conversations">;
  currentUserId: Id<"users">;
  isGroup?: boolean;
}

export function MessageList({
  conversationId,
  currentUserId,
  isGroup,
}: MessageListProps) {
  const messages = useQuery(api.messages.list, { conversationId }) ?? [];
  const typingData = useQuery(api.typing.getTyping, { conversationId }) ?? [];
  const markRead = useMutation(api.members.markRead);

  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const prevMessageCountRef = useRef(messages.length);
  const prevConversationIdRef = useRef(conversationId);

  // Mark conversation as read when viewing
  useEffect(() => {
    markRead({ conversationId });
  }, [conversationId, markRead, messages.length]);

  // Track scroll position
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    // Buffer of 100px to consider "at bottom"
    const atBottom = scrollHeight - scrollTop - clientHeight < 100;
    setIsAtBottom(atBottom);

    if (atBottom) {
      setHasNewMessages(false);
    }
  }, []);

  // Auto-scroll logic
  useEffect(() => {
    const isConversationChange = prevConversationIdRef.current !== conversationId;
    prevConversationIdRef.current = conversationId;

    if (messages.length === 0) {
      prevMessageCountRef.current = 0;
      return;
    }

    const isInitialLoad = isConversationChange || prevMessageCountRef.current === 0;
    const hasNewMessage = !isConversationChange && messages.length > prevMessageCountRef.current;
    
    // Check if the latest message is from the current user
    const latestMessage = messages[messages.length - 1];
    const isLatestFromMe = latestMessage?.senderId === currentUserId;

    if (isInitialLoad) {
      setTimeout(() => {
        if (containerRef.current) {
           containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      }, 150);
    } else if (hasNewMessage && containerRef.current) {
      // Use setTimeout to ensure the browser has computed the new DOM layout bounds
      setTimeout(() => {
        if (!containerRef.current) return;
        
        // Calculate how far we are from the bottom AFTER the new message was injected
        const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
        
        // If we are within ~300px from the bottom (roughly the height of a few messages)
        // or if we just sent the message ourselves, auto-scroll to reveal it.
        if (distanceFromBottom < 300 || isLatestFromMe) {
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
          setHasNewMessages(false);
        } else {
          // We are scrolled significantly further up. Show the floating button.
          setHasNewMessages(true);
        }
      }, 100);
    }

    prevMessageCountRef.current = messages.length;
  // Use messages.length instead of messages to prevent React dependency array size errors
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, conversationId, currentUserId]);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setHasNewMessages(false);
    setIsAtBottom(true);
  };

  const typingNames = typingData
    .filter((t): t is { userId: Id<"users">; name: string } => t !== null)
    .map((t) => t.name);

  if (messages.length === 0 && typingNames.length === 0) {
    return <EmptyState type="no-messages" />;
  }

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-transparent">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-2 scroll-smooth"
      >
        {messages.map((message) => (
          <MessageItem
            key={message._id}
            id={message._id}
            body={message.body}
            senderName={message.senderName}
            senderImage={message.senderImage}
            senderId={message.senderId}
            currentUserId={currentUserId}
            timestamp={message._creationTime}
            isDeleted={message.isDeleted}
            reactions={message.reactions as Array<{ emoji: string; users: Id<"users">[] }> | undefined}
            isGroup={isGroup}
          />
        ))}

        <TypingIndicator names={typingNames} />
        <div ref={bottomRef} className="h-4" />
      </div>

      {/* Scroll to bottom button */}
      {(!isAtBottom || hasNewMessages) && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur-xl border border-cyan-500/30 text-white text-sm font-medium rounded-full shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:bg-black/60 hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] transition-all animate-in slide-in-from-bottom-4 group z-20"
        >
          {hasNewMessages && <Sparkles className="h-4 w-4 text-cyan-400 group-hover:scale-110 transition-transform drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />}
          <span className="drop-shadow-sm">{hasNewMessages ? "New messages" : "Jump to present"}</span>
          <ChevronDown className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
