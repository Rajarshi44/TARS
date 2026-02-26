import { MessageCircle, Search, Users } from "lucide-react";

interface EmptyStateProps {
  type: "no-conversations" | "no-messages" | "no-results" | "select-conversation";
}

const states = {
  "no-conversations": {
    icon: MessageCircle,
    title: "No conversations yet",
    description: "Search for users to start a conversation",
  },
  "no-messages": {
    icon: MessageCircle,
    title: "No messages yet",
    description: "Send a message to start the conversation",
  },
  "no-results": {
    icon: Search,
    title: "No results found",
    description: "Try a different search term",
  },
  "select-conversation": {
    icon: Users,
    title: "Welcome to TARS Chat",
    description: "Select a conversation from the sidebar or search for users to start chatting",
  },
};

export function EmptyState({ type }: EmptyStateProps) {
  const state = states[type];
  const Icon = state.icon;

  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-in fade-in zoom-in-95 duration-500 bg-transparent">
      <div className="relative group mb-6">
        <div className="relative w-20 h-20 rounded-full bg-white/5 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)] flex items-center justify-center transform transition-transform group-hover:scale-105 border border-white/10">
          <Icon className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
        </div>
      </div>
      <h3 className="text-2xl font-bold text-white mb-2 font-display">{state.title}</h3>
      <p className="text-sm text-zinc-400 max-w-[280px] leading-relaxed">
        {state.description}
      </p>
    </div>
  );
}
