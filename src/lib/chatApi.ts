import { ChatMessage } from '../types';
import { Database } from './database.types';
import { supabase } from './supabase';

type MessageRow = Database['public']['Tables']['marketplace_messages']['Row'];
type ConversationRow = Database['public']['Tables']['marketplace_conversations']['Row'];

export interface MarketplaceConversationSummary {
  conversationId?: string;
  listingId: string;
  listingTitle: string;
  listingPriceRwf: number;
  otherUserName: string;
  createdAt?: string;
}

const toMarketplaceMessage = (row: MessageRow): ChatMessage => ({
  id: row.id,
  conversationId: row.conversation_id,
  senderId: row.sender_id,
  text: row.body,
  createdAt: row.created_at,
});

const toConversationSummary = (
  row: ConversationRow,
  otherUserName: string
): MarketplaceConversationSummary => ({
  conversationId: row.id,
  listingId: row.listing_id,
  listingTitle: row.listing_title,
  listingPriceRwf: row.listing_price_rwf,
  otherUserName,
  createdAt: row.created_at,
});

export const getOrCreateConversation = async (listingId: string): Promise<string> => {
  if (!supabase) throw new Error('Chat requires Supabase configuration.');
  const { data, error } = await supabase.rpc('get_or_create_listing_conversation', {
    p_listing_id: listingId,
  });
  if (error) throw error;
  if (!data) throw new Error('Could not open this conversation.');
  return data;
};

export const fetchUserConversations = async (
  userId: string
): Promise<MarketplaceConversationSummary[]> => {
  if (!supabase) throw new Error('Chat requires Supabase configuration.');
  const [asBuyer, asSeller] = await Promise.all([
    supabase.from('marketplace_conversations').select('*').eq('buyer_id', userId),
    supabase.from('marketplace_conversations').select('*').eq('seller_id', userId),
  ]);
  if (asBuyer.error) throw asBuyer.error;
  if (asSeller.error) throw asSeller.error;

  const conversations = [...asBuyer.data, ...asSeller.data]
    .filter((row, index, rows) => rows.findIndex((other) => other.id === row.id) === index)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (conversations.length === 0) return [];

  const otherUserIds = [...new Set(conversations.map((row) =>
    row.buyer_id === userId ? row.seller_id : row.buyer_id
  ))];
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, display_name')
    .in('id', otherUserIds);
  if (error) throw error;
  const namesById = new Map(profiles.map((profile) => [profile.id, profile.display_name]));

  return conversations.map((row) => {
    const otherUserId = row.buyer_id === userId ? row.seller_id : row.buyer_id;
    return toConversationSummary(row, namesById.get(otherUserId) || 'Campus user');
  });
};

export const fetchConversationMessages = async (
  conversationId: string
): Promise<ChatMessage[]> => {
  if (!supabase) throw new Error('Chat requires Supabase configuration.');
  const { data, error } = await supabase
    .from('marketplace_messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data.map(toMarketplaceMessage);
};

export const sendConversationMessage = async (
  conversationId: string,
  senderId: string,
  text: string
): Promise<ChatMessage> => {
  if (!supabase) throw new Error('Chat requires Supabase configuration.');
  const { data, error } = await supabase
    .from('marketplace_messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      body: text.trim(),
    })
    .select('*')
    .single();
  if (error) throw error;
  return toMarketplaceMessage(data);
};
