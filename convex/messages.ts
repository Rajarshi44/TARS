import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Send a message
export const send = mutation({
  args: {
    conversationId: v.id("conversations"),
    body: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!currentUser) throw new Error("User not found");

    // Verify user is participant
    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation || !conversation.participants.includes(currentUser._id)) {
      throw new Error("Not a participant");
    }

    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: currentUser._id,
      body: args.body,
      isDeleted: false,
    });

    // Update conversation last message
    await ctx.db.patch(args.conversationId, {
      lastMessageId: messageId,
      lastMessageTime: Date.now(),
    });

    // Clear typing indicator for this user
    const typingIndicator = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversation_user", (q) =>
        q
          .eq("conversationId", args.conversationId)
          .eq("userId", currentUser._id)
      )
      .unique();

    if (typingIndicator) {
      await ctx.db.delete(typingIndicator._id);
    }

    // Update sender's lastReadTime
    const membership = await ctx.db
      .query("conversationMembers")
      .withIndex("by_conversation_user", (q) =>
        q
          .eq("conversationId", args.conversationId)
          .eq("userId", currentUser._id)
      )
      .unique();

    if (membership) {
      await ctx.db.patch(membership._id, { lastReadTime: Date.now() });
    }

    return messageId;
  },
});

// List messages in a conversation
export const list = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .collect();

    // Attach sender info to each message
    const messagesWithSender = await Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          senderName: sender?.name ?? "Deleted User",
          senderImage: sender?.imageUrl,
        };
      })
    );

    return messagesWithSender;
  },
});

// Soft delete a message
export const deleteMessage = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!currentUser) throw new Error("User not found");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Only allow deleting own messages
    if (message.senderId !== currentUser._id) {
      throw new Error("Can only delete own messages");
    }

    await ctx.db.patch(args.messageId, { isDeleted: true });
  },
});

// Toggle reaction on a message
export const react = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!currentUser) throw new Error("User not found");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    const reactions = message.reactions ?? [];
    const existingReactionIndex = reactions.findIndex(
      (r) => r.emoji === args.emoji
    );

    if (existingReactionIndex !== -1) {
      const emojiReaction = reactions[existingReactionIndex];
      // Check if user already reacted
      if (emojiReaction.users.includes(currentUser._id)) {
        // Remove user
        emojiReaction.users = emojiReaction.users.filter(
          (id) => id !== currentUser._id
        );
        if (emojiReaction.users.length === 0) {
          // Remove emoji completely if no users left
          reactions.splice(existingReactionIndex, 1);
        }
      } else {
        // Add user to existing emoji
        emojiReaction.users.push(currentUser._id);
      }
    } else {
      // Add new reaction object
      reactions.push({ emoji: args.emoji, users: [currentUser._id] });
    }

    await ctx.db.patch(args.messageId, { reactions });
  },
});
