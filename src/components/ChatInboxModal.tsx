import React, { useEffect, useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserConversations, MarketplaceConversationSummary } from '../lib/chatApi';

interface ChatInboxModalProps {
  onClose: () => void;
  onOpenConversation: (conversation: MarketplaceConversationSummary) => void;
}

export const ChatInboxModal: React.FC<ChatInboxModalProps> = ({
  onClose,
  onOpenConversation,
}) => {
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState<MarketplaceConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    void fetchUserConversations(currentUser.id)
      .then((nextConversations) => {
        if (active) setConversations(nextConversations);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : 'Could not load chats.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-inbox-title"
        className="flex max-h-[min(40rem,calc(100vh-1.5rem))] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-amber-400" />
            <h2 id="chat-inbox-title" className="text-sm font-bold text-white">Your chats</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close chats" className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="min-h-48 flex-1 space-y-2 overflow-y-auto p-4">
          {isLoading ? (
            <p role="status" className="py-8 text-center text-xs text-slate-400">Loading chats…</p>
          ) : error ? (
            <p role="alert" className="py-8 text-center text-xs text-rose-300">{error}</p>
          ) : conversations.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No chats yet. Open a listing and choose “Chat with seller” to contact its owner.
            </p>
          ) : conversations.map((conversation) => (
            <button
              type="button"
              key={conversation.conversationId}
              onClick={() => onOpenConversation(conversation)}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-700 bg-slate-800/70 p-3 text-left hover:border-amber-400/50 hover:bg-slate-800"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <MessageSquare className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-white">{conversation.listingTitle}</span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                  {conversation.otherUserName} · {conversation.listingPriceRwf.toLocaleString()} RWF
                </span>
              </span>
              {conversation.createdAt && (
                <time className="shrink-0 text-[10px] text-slate-500" dateTime={conversation.createdAt}>
                  {new Date(conversation.createdAt).toLocaleDateString()}
                </time>
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
