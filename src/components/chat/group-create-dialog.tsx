"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, X, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function GroupCreateDialog() {
  const [open, setOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<Id<"users">[]>([]);
  const allUsers = useQuery(api.users.list) ?? [];
  const createGroup = useMutation(api.conversations.createGroup);
  const router = useRouter();

  const toggleUser = (userId: Id<"users">) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreate = async () => {
    if (!groupName.trim() || selectedUsers.length < 1) return;

    const conversationId = await createGroup({
      name: groupName.trim(),
      description: groupDescription.trim() || undefined,
      memberIds: selectedUsers,
    });

    setOpen(false);
    
    // Slight delay to allow dialog animation to complete before navigating
    setTimeout(() => {
      setGroupName("");
      setGroupDescription("");
      setSelectedUsers([]);
      router.push(`/chat/${conversationId}`);
    }, 150);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-full hover:bg-white/10 text-zinc-400 hover:text-cyan-400 transition-colors"
          title="New group"
        >
          <Users className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-zinc-950/90 backdrop-blur-xl border-white/10 text-white shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-white">Create Group Chat</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <Input
            placeholder="Group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="bg-black/30 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-cyan-500/50"
          />
          <Input
            placeholder="Group description (optional)"
            value={groupDescription}
            onChange={(e) => setGroupDescription(e.target.value)}
            className="bg-black/30 border-white/10 text-white placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-cyan-500/50"
          />

          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {selectedUsers.map((userId) => {
                const user = allUsers.find((u) => u._id === userId);
                return (
                  <span
                    key={userId}
                    className="inline-flex items-center gap-1 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-full px-2.5 py-1 text-xs font-medium"
                  >
                    {user?.name}
                    <button onClick={() => toggleUser(userId)} className="hover:text-cyan-100 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          <ScrollArea className="h-[250px]">
            <div className="space-y-0.5">
              {allUsers.map((user) => {
                const isSelected = selectedUsers.includes(user._id);
                return (
                  <button
                    key={user._id}
                    onClick={() => toggleUser(user._id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-left border",
                      isSelected
                        ? "bg-cyan-500/10 border-cyan-500/30 shadow-[inset_0_0_15px_rgba(6,182,212,0.1)]"
                        : "bg-transparent border-transparent hover:bg-white/5"
                    )}
                  >
                    <Avatar className="h-9 w-9 ring-1 ring-white/10">
                      <AvatarImage src={user.imageUrl} />
                      <AvatarFallback className="bg-zinc-800 text-zinc-300 text-xs font-medium">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className={cn(
                      "flex-1 text-sm font-medium truncate",
                      isSelected ? "text-cyan-300" : "text-zinc-300"
                    )}>
                      {user.name}
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 text-cyan-400 flex-shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollArea>

          <Button
            onClick={handleCreate}
            disabled={!groupName.trim() || selectedUsers.length < 1}
            className="w-full bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)] border border-cyan-400/20"
          >
            Create Group ({selectedUsers.length} selected)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
