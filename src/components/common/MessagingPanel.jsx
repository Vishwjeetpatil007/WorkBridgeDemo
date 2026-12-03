import { useEffect, useState } from 'react';
import { Send, MessageSquare, UserCheck } from 'lucide-react';
import { useAppData, useAuth } from '../../hooks/useApp';
import { messagingService } from '../../services/messagingService';
import { formatTimestamp } from '../../utils/formatters';
import { SafeImage } from './SafeImage';
import { DemoNoticeBanner } from './DemoNoticeBanner';
import { EmptyState } from './EmptyState';

/**
 * Shared Messaging Interface for Customer & Worker Dashboards.
 * Uses temporary local demo messages; real-time sync arrives in Phase 2 via Supabase.
 */
export function MessagingPanel({ initialConversationId = null }) {
  const { currentUser } = useAuth();
  const {
    conversations,
    workers,
    sendMessage,
    markConversationRead,
  } = useAppData();

  const userConversations = messagingService.getConversationsForUser(
    conversations,
    currentUser
  );

  const [selectedId, setSelectedId] = useState(initialConversationId);
  const [draft, setDraft] = useState('');

  const activeConv =
    userConversations.find((c) => c.id === selectedId) || userConversations[0] || null;

  useEffect(() => {
    if (activeConv && currentUser?.role) {
      const unreadCount =
        currentUser.role === 'customer'
          ? activeConv.unreadByCustomer
          : activeConv.unreadByWorker;
      if (unreadCount > 0) {
        markConversationRead(activeConv.id, currentUser.role);
      }
    }
  }, [activeConv, currentUser?.role, markConversationRead]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!activeConv || !draft.trim() || !currentUser) return;
    sendMessage(activeConv.id, currentUser.userId || currentUser.id, currentUser.role, draft);
    setDraft('');
  };

  if (userConversations.length === 0) {
    return (
      <div className="space-y-4">
        <DemoNoticeBanner
          compact
          message="Local demo messaging only. Real-time messaging will be connected with Supabase Realtime in Phase 2."
        />
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Messages with workers or customers will appear here once a service conversation starts."
        />
      </div>
    );
  }

  const getCounterpartName = (conv) =>
    currentUser?.role === 'customer' ? conv.workerName : conv.customerName;

  const getCounterpartSub = (conv) =>
    currentUser?.role === 'customer' ? conv.workerProfession : 'Customer';

  const getCounterpartAvatar = (conv) => {
    if (currentUser?.role === 'customer') {
      const w = workers.find((item) => item.id === conv.workerId);
      return w?.avatarUrl || '';
    }
    return '';
  };

  return (
    <div className="space-y-4">
      <DemoNoticeBanner
        compact
        message="Messages below are stored in local demo state. Real-time multi-device delivery is not active in Phase 1."
      />

      <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-3">
        {/* Conversation list */}
        <div className="border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
            <h2 className="font-display text-sm font-bold text-navy-900">
              Conversations ({userConversations.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[300px] lg:max-h-[480px] overflow-y-auto">
            {userConversations.map((conv) => {
              const unread =
                currentUser?.role === 'customer'
                  ? conv.unreadByCustomer
                  : conv.unreadByWorker;
              const lastMsg = conv.messages[conv.messages.length - 1];
              const isSelected = activeConv?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setSelectedId(conv.id)}
                  className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <SafeImage
                    src={getCounterpartAvatar(conv)}
                    name={getCounterpartName(conv)}
                    alt={getCounterpartName(conv)}
                    className="h-10 w-10 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-sm text-navy-900">
                        {getCounterpartName(conv)}
                      </span>
                      {unread > 0 && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-teal-600 px-1.5 text-[11px] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-teal-700">
                      {getCounterpartSub(conv)}
                    </p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {lastMsg ? lastMsg.text : 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Message thread */}
        <div className="flex flex-col lg:col-span-2 min-h-[420px] max-h-[540px]">
          {activeConv && (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={getCounterpartAvatar(activeConv)}
                    name={getCounterpartName(activeConv)}
                    alt={getCounterpartName(activeConv)}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-display text-sm font-bold text-navy-900">
                      {getCounterpartName(activeConv)}
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <UserCheck className="h-3.5 w-3.5 text-teal-600" />
                      {getCounterpartSub(activeConv)} • Local Demo Thread
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-5">
                {activeConv.messages.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    Start the conversation by sending a message below.
                  </p>
                ) : (
                  activeConv.messages.map((msg) => {
                    const isMine = msg.senderRole === currentUser?.role;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? 'bg-navy-800 text-white rounded-br-sm'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                          }`}
                        >
                          <p>{msg.text}</p>
                        </div>
                        <span className="mt-1 px-1 text-[11px] text-slate-400">
                          {formatTimestamp(msg.timestamp)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-200 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type your message (local demo)..."
                  aria-label="Message input"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
