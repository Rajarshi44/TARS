import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Create or get a 1-on-1 conversation
export const createOrGet = mutation({
  args: { otherUserId: v.id("users") },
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

    // Check if conversation already exists between these two users
    const allConversations = await ctx.db.query("conversations").collect();
    const existingConversation = allConversations.find(
      (conv) =>
        !conv.isGroup &&
        conv.participants.length === 2 &&
        conv.participants.includes(currentUser._id) &&
        conv.participants.includes(args.otherUserId)
    );

    if (existingConversation) {
      return existingConversation._id;
    }

    // Create new conversation
    const conversationId = await ctx.db.insert("conversations", {
      isGroup: false,
      participants: [currentUser._id, args.otherUserId],
      lastMessageTime: Date.now(),
    });

    // Create membership records
    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: currentUser._id,
      lastReadTime: Date.now(),
    });

    await ctx.db.insert("conversationMembers", {
      conversationId,
      userId: args.otherUserId,
    });

    return conversationId;
  },
});

// Create a group conversation
export const createGroup = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    memberIds: v.array(v.id("users")),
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

    const allParticipants = [currentUser._id, ...args.memberIds];

    const conversationId = await ctx.db.insert("conversations", {
      isGroup: true,
      groupName: args.name,
      description: args.description,
      participants: allParticipants,
      lastMessageTime: Date.now(),
    });

    // Create membership records for all participants
    for (const userId of allParticipants) {
      await ctx.db.insert("conversationMembers", {
        conversationId,
        userId,
        lastReadTime: userId === currentUser._id ? Date.now() : undefined,
      });
    }

    return conversationId;
  },
});

// List conversations for current user with last message preview
export const list = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!currentUser) return [];

    // Get all conversation memberships for this user
    const memberships = await ctx.db
      .query("conversationMembers")
      .withIndex("by_user", (q) => q.eq("userId", currentUser._id))
      .collect();

    const conversations = await Promise.all(
      memberships.map(async (membership) => {
        const conversation = await ctx.db.get(membership.conversationId);
        if (!conversation) return null;

        // Get last message
        let lastMessage = null;
        if (conversation.lastMessageId) {
          lastMessage = await ctx.db.get(conversation.lastMessageId);
        }

        // Get other participants' info
        const otherParticipants = await Promise.all(
          conversation.participants
            .filter((id) => id !== currentUser._id)
            .map((id) => ctx.db.get(id))
        );

        // Count unread messages
        const lastReadTime = membership.lastReadTime ?? 0;
        const allMessages = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) =>
            q.eq("conversationId", conversation._id)
          )
          .collect();

        const unreadCount = allMessages.filter(
          (msg) =>
            msg._creationTime > lastReadTime &&
            msg.senderId !== currentUser._id
        ).length;

        return {
          ...conversation,
          lastMessage,
          otherParticipants: otherParticipants.filter(Boolean),
          unreadCount,
        };
      })
    );

    return conversations
      .filter(Boolean)
      .sort(
        (a, b) => (b!.lastMessageTime ?? 0) - (a!.lastMessageTime ?? 0)
      );
  },
});

// Get a single conversation
export const get = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const currentUser = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier)
      )
      .unique();

    if (!currentUser) return null;

    const conversation = await ctx.db.get(args.conversationId);
    if (!conversation) return null;

    // Verify user is a participant
    if (!conversation.participants.includes(currentUser._id)) return null;

    const otherParticipants = await Promise.all(
      conversation.participants
        .filter((id) => id !== currentUser._id)
        .map((id) => ctx.db.get(id))
    );

    const allParticipantsInfo = conversation.isGroup
      ? await Promise.all(conversation.participants.map((id) => ctx.db.get(id)))
      : undefined;

    return {
      ...conversation,
      otherParticipants: otherParticipants.filter(Boolean),
      allParticipantsInfo: allParticipantsInfo?.filter(Boolean),
      currentUserId: currentUser._id,
    };
  },
});
