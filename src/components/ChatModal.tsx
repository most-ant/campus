import React, { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { ChatMessage } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  fetchConversationMessages,
  getOrCreateConversation,
  MarketplaceConversationSummary,
  sendConversationMessage,
} from '../lib/chatApi';

interface ChatModalProps {
  conversation: MarketplaceConversationSummary;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ conversation, onClose }) => {
  const { currentUser } = useAuth();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    let pollingTimer: number | undefined;
    let activeConversationId: string | null = null;

    const loadConversation = async () => {
      try {
        activeConversationId = conversation.conversationId
          || await getOrCreateConversation(conversation.listingId);
        if (!active) return;
        setConversationId(activeConversationId);
        const nextMessages = await fetchConversationMessages(activeConversationId);
        if (!active) return;
        setMessages(nextMessages);
        pollingTimer = window.setInterval(() => {
          if (!activeConversationId) return;
          void fetchConversationMessages(activeConversationId)
            .then((nextMessages) => {
              if (active) {
                setMessages(nextMessages);
                setError('');
              }
            })
            .catch((loadError: unknown) => {
              if (active) {
                setError(loadError instanceof Error ? loadError.message : 'Could not refresh messages.');
              }
            });
        }, 4000);
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Could not open this conversation.');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadConversation();
    return () => {
      active = false;
      if (pollingTimer !== undefined) window.clearInterval(pollingTimer);
    };
  }, [currentUser, conversation.conversationId, conversation.listingId]);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !conversationId || !currentUser || isSending) return;

    setIsSending(true);
    setError('');
    try {
      const message = await sendConversationMessage(conversationId, currentUser.id, text);
      setMessages((currentMessages) => currentMessages.some(({ id }) => id === message.id)
        ? currentMessages
        : [...currentMessages, message]);
      setDraft('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not send your message.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        className="flex max-h-[min(44rem,calc(100vh-1.5rem))] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <MessageSquare className="h-5 w-5 shrink-0 text-amber-400" />
            <div className="min-w-0">
              <h2 id="chat-title" className="truncate text-sm font-bold text-white">
                Chat with {conversation.otherUserName}
              </h2>
              <p className="truncate text-xs text-slate-400">
                {conversation.listingTitle} · {conversation.listingPriceRwf.toLocaleString()} RWF
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close chat" className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div ref={messageListRef} aria-live="polite" className="min-h-48 flex-1 space-y-3 overflow-y-auto bg-slate-950/40 p-4">
          {isLoading ? (
            <p role="status" className="py-8 text-center text-xs text-slate-400">Opening conversation…</p>
          ) : messages.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              Start the conversation with the product owner. Discuss the item and arrange a safe meetup here.
            </p>
          ) : messages.map((message) => {
            const isOwnMessage = message.senderId === currentUser?.id;
            return (
              <div key={message.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 ${isOwnMessage ? 'bg-amber-400 text-slate-950' : 'border border-slate-700 bg-slate-800 text-slate-100'}`}>
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                  <time className={`mt-1 block text-right text-[10px] ${isOwnMessage ? 'text-slate-700' : 'text-slate-400'}`} dateTime={message.createdAt}>
                    {new Date(message.createdAt).toLocaleString()}
                  </time>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-800 p-3 sm:p-4">
          {error && <p role="alert" className="mb-2 text-xs text-rose-300">{error}</p>}
          <p className="mb-2 text-[10px] text-slate-400">
            CampusTrade does not process payments. Arrange payment directly with the seller.
          </p>
          <form onSubmit={handleSend} className="flex items-end gap-2">
            <textarea
              aria-label="Write a message"
              maxLength={2000}
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Message the product owner…"
              className="min-h-11 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
              disabled={isLoading || !conversationId || isSending}
            />
            <button
              type="submit"
              disabled={isLoading || !conversationId || !draft.trim() || isSending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
