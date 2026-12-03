/**
 * Messaging Service (Phase 1: Local Demo State)
 *
 * FUTURE SUPABASE INTEGRATION:
 * Replace with `supabase.from('messages')` queries and
 * `supabase.channel('messages')` Postgres Changes subscriptions.
 */

export const messagingService = {
  getConversationsForUser(conversations, user) {
    if (!user) return [];
    if (user.role === 'customer') {
      return conversations.filter((c) => c.customerId === user.id);
    }
    if (user.role === 'worker') {
      const workerId = user.workerId || user.id;
      return conversations.filter((c) => c.workerId === workerId);
    }
    return conversations;
  },

  createMessage({ senderId, senderRole, text }) {
    return {
      id: `msg-${Date.now()}`,
      senderId,
      senderRole,
      text: text.trim(),
      timestamp: new Date().toISOString(),
    };
  },
};
