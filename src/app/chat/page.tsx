"use client";

import { Sidebar } from "@/components/chat/sidebar";
import { EmptyState } from "@/components/chat/empty-state";

export default function ChatPage() {
  return (
    <>
      {/* Mobile: show sidebar */}
      <div className="flex flex-col h-full md:hidden">
        <Sidebar />
      </div>

      {/* Desktop: show empty state */}
      <div className="hidden md:flex flex-col items-center justify-center h-full">
        <EmptyState type="select-conversation" />
      </div>
    </>
  );
}
