"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import { ChatHeader } from "@/components/chat/chat-header";
import { MessageList } from "@/components/chat/message-list";
import { MessageInput } from "@/components/chat/message-input";
import { useParams } from "next/navigation";

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params.conversationId as Id<"conversations">;
  const conversation = useQuery(api.conversations.get, { conversationId });

  if (conversation === undefined) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (conversation === null) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Conversation not found</p>
      </div>
    );
  }

  const name = conversation.isGroup
    ? conversation.groupName ?? "Group"
    : conversation.otherParticipants?.[0]?.name ?? "Unknown";

  const imageUrl = conversation.isGroup
    ? undefined
    : conversation.otherParticipants?.[0]?.imageUrl;

  const isOnline = conversation.isGroup
    ? undefined
    : conversation.otherParticipants?.[0]?.isOnline;

  return (
    <div className="flex flex-col h-full">
      <ChatHeader
        name={name}
        imageUrl={imageUrl}
        isOnline={isOnline}
        isGroup={conversation.isGroup}
        memberCount={conversation.participants.length}
        description={conversation.description}
        participants={conversation.allParticipantsInfo}
      />
      <MessageList
        conversationId={conversationId}
        currentUserId={conversation.currentUserId}
        isGroup={conversation.isGroup}
      />
      <MessageInput conversationId={conversationId} />
    </div>
  );
}
