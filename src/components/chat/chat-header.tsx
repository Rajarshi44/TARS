"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { OnlineIndicator } from "./online-indicator";
import { ArrowLeft, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GroupInfoDialog } from "./group-info-dialog";

interface ChatHeaderProps {
  name: string;
  imageUrl?: string;
  isOnline?: boolean;
  isGroup?: boolean;
  memberCount?: number;
  description?: string;
  participants?: any[];
}

export function ChatHeader({
  name,
  imageUrl,
  isOnline,
  isGroup,
  memberCount,
  description,
  participants = [],
}: ChatHeaderProps) {
  const router = useRouter();
  const [showGroupInfo, setShowGroupInfo] = useState(false);

  return (
    <>
      <div className="flex items-center gap-4 px-5 py-4 bg-zinc-900/40 backdrop-blur-md border-b border-white/10 shadow-sm z-10 w-full relative">
      {/* Back button - mobile only */}
      <button
        onClick={() => router.push("/chat")}
        className="md:hidden p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="relative">
        {isGroup ? (
          <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-2 ring-white/30">
            <Users className="h-5 w-5 text-white" />
          </div>
        ) : (
          <Avatar className="h-10 w-10 ring-2 ring-white/30 shadow-sm">
            <AvatarImage src={imageUrl} />
            <AvatarFallback className="bg-white/20 text-white font-medium">
              {name?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        )}
        {!isGroup && isOnline !== undefined && (
          <OnlineIndicator
            isOnline={isOnline}
            size="sm"
            className="absolute -bottom-0.5 -right-0.5 ring-2 ring-cyan-600"
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        {isGroup ? (
          <button
            onClick={() => setShowGroupInfo(true)}
            className="text-left hover:opacity-80 transition-opacity"
            title="View group info"
          >
            <h2 className="font-semibold text-base text-white truncate">{name}</h2>
            <p className="text-[10px] text-cyan-100 opacity-90 font-medium tracking-wide">
              {memberCount} members
            </p>
          </button>
        ) : (
          <div>
            <h2 className="font-semibold text-base text-white truncate">{name}</h2>
            <p className="text-[10px] text-cyan-100 opacity-90 font-medium tracking-wide">
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        )}
      </div>
    </div>

    {isGroup && (
      <GroupInfoDialog
        open={showGroupInfo}
        onOpenChange={setShowGroupInfo}
        name={name}
        description={description}
        participants={participants}
      />
    )}
    </>
  );
}
