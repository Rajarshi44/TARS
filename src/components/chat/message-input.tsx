"use client";

import { useState, useRef, useCallback } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FiSend, FiZap } from "react-icons/fi";
import { toast } from "sonner";

interface MessageInputProps {
  conversationId: Id<"conversations">;
}

export function MessageInput({ conversationId }: MessageInputProps) {
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const sendMessage = useMutation(api.messages.send);
  const setTyping = useMutation(api.typing.setTyping);
  const clearTyping = useMutation(api.typing.clearTyping);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTyping = useCallback(() => {
    setTyping({ conversationId });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      clearTyping({ conversationId });
    }, 2500);
  }, [conversationId, setTyping, clearTyping]);

  const handleSend = async () => {
    const trimmed = body.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    setBody("");

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    try {
      await sendMessage({ conversationId, body: trimmed });
    } catch {
      toast.error("Failed to send message. Please try again.");
      setBody(trimmed);
    } finally {
      setIsSending(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 bg-transparent mt-auto relative z-10 w-full backdrop-blur-sm border-t border-white/5">
      <div className="flex items-center gap-2 max-w-4xl mx-auto rounded-full bg-black/40 backdrop-blur-xl border border-white/10 shadow-lg p-1.5 transition-all focus-within:ring-1 focus-within:ring-cyan-500/50 focus-within:border-cyan-500">
        <div className="pl-3 animate-pulse text-cyan-400">
          <FiZap size={16} />
        </div>
        <Input
          ref={inputRef}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            handleTyping();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message..."
          className="flex-1 bg-transparent border-0 focus-visible:ring-0 text-white placeholder:text-zinc-500 shadow-none text-sm h-10 px-2 font-sans"
          disabled={isSending}
        />
        <Button
          onClick={handleSend}
          disabled={!body.trim() || isSending}
          size="icon"
          className="bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white rounded-full h-10 w-10 flex-shrink-0 transition-transform active:scale-95 disabled:opacity-50 shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_20px_rgba(6,182,212,0.6)] border border-cyan-300/20"
        >
          <FiSend size={16} className="ml-0.5" />
        </Button>
      </div>
    </div>
  );
}
