"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users } from "lucide-react";
import { OnlineIndicator } from "./online-indicator";
import { Id } from "../../../convex/_generated/dataModel";

interface User {
  _id: Id<"users">;
  name: string;
  imageUrl?: string;
  isOnline: boolean;
}

interface GroupInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  description?: string;
  participants: User[];
}

export function GroupInfoDialog({
  open,
  onOpenChange,
  name,
  description,
  participants,
}: GroupInfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-zinc-950/90 backdrop-blur-xl border-white/10 text-white shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-2">
            <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center ring-2 ring-white/20">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <DialogTitle className="font-display text-xl text-white">{name}</DialogTitle>
              <p className="text-sm text-cyan-200/80 mt-1">
                {participants.length} members
              </p>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          {description && (
            <div className="bg-black/20 p-4 rounded-lg border border-white/5">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                Description
              </h4>
              <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                {description}
              </p>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 pl-1">
              Members
            </h4>
            <ScrollArea className="h-[250px] pr-4">
              <div className="space-y-2">
                {participants.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <div className="relative">
                      <Avatar className="h-10 w-10 ring-1 ring-white/10">
                        <AvatarImage src={user.imageUrl} />
                        <AvatarFallback className="bg-zinc-800 text-zinc-300 text-sm font-medium">
                          {user.name?.charAt(0)?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {user.isOnline !== undefined && (
                        <OnlineIndicator
                          isOnline={user.isOnline}
                          size="sm"
                          className="absolute -bottom-0.5 -right-0.5 ring-2 ring-zinc-950"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-zinc-200 block truncate">
                        {user.name}
                      </span>
                      <span className="text-[10px] text-zinc-500 block truncate">
                        {user.isOnline ? "Online" : "Offline"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
