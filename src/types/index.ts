export type CampusId =
  | 'ur-cst'
  | 'ur-huye'
  | 'ur-gikondo'
  | 'ur-remera'
  | 'alu-kigali'
  | 'kepler-kigali'
  | 'cmu-africa'
  | 'auca-masoro'
  | 'mku-kigali'
  | 'ines-ruhengeri'
  | 'ur-rukara'
  | 'ur-busogo'
  | 'ur-nyagatare'
  | 'unilak-kigali'
  | 'unilak-nyanza'
  | 'unilak-rwamagana'
  | 'ulk-kigali'
  | 'uok-kigali'
  | 'uok-musanze'
  | 'utb-kigali'
  | 'piass-huye'
  | 'cur-huye'
  | 'kibogora-nyamasheke'
  | 'rp-iprc-kigali'
  | 'rp-iprc-huye'
  | 'rp-iprc-musanze'
  | 'rp-iprc-tumba'
  | 'rp-iprc-gishari'
  | 'rp-iprc-kitabi'
  | 'rp-iprc-karongi'
  | 'rp-iprc-ngoma'
  | 'ughe-butaro'
  | 'eaur-nyagatare'
  | 'ilpd-nya';

export interface Campus {
  id: CampusId;
  name: string;
  shortName: string;
  location: string;
  popularMeetups: string[];
}

export type ItemCategory =
  | 'all'
  | 'textbooks'
  | 'electronics'
  | 'lab_tools'
  | 'dorm'
  | 'summaries'
  | 'stationery';

export type ItemCondition = 'Brand New' | 'Like New' | 'Good' | 'Fair / Well-Used';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  campusId: CampusId;
  major: string;
  yearOfStudy: string;
  momoNumber: string; // Rwanda MTN format: +250 78...
  isStudentVerified: boolean;
  reputation: {
    averageRating: number;
    totalReviews: number;
    itemAccuracy: number;
    communication: number;
    punctuality: number;
    completedDeals: number;
    responseTimeMinutes: number;
  };
  badges: string[];
  joinedDate: string;
}

export interface Review {
  id: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerAvatar: string;
  itemId: string;
  itemTitle: string;
  rating: number; // 1-5
  comment: string;
  date: string;
  tags: string[];
}

export type EscrowStatus =
  | 'available'
  | 'in_escrow'
  | 'meetup_scheduled'
  | 'completed'
  | 'disputed'
  | 'refunded';

export interface MarketplaceItem {
  id: string;
  title: string;
  category: ItemCategory;
  priceRwf: number;
  originalRetailRwf: number;
  condition: ItemCondition;
  campusId: CampusId | 'public';
  sellerId: string;
  seller: User;
  description: string;
  images: string[];
  courseCode?: string;
  suggestedMeetup: string;
  createdAt: string;
  status: EscrowStatus;
  escrowDetails?: {
    buyerId: string;
    buyerName: string;
    buyerMomoNumber: string;
    momoTransactionId: string;
    itemPrice: number;
    platformFeeRwf: number; // 5%
    sellerPayoutRwf: number; // 95%
    handshakeCode: string; // 4-digit verification code
    paidAt: string;
    releasedAt?: string;
  };
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  systemActionType?: 'payment_held' | 'handshake_ready' | 'funds_released' | 'meetup_set';
  offerPriceRwf?: number;
}

export interface Conversation {
  id: string;
  itemId: string;
  itemTitle: string;
  itemPriceRwf: number;
  itemImage: string;
  sellerId: string;
  buyerId: string;
  otherUser: User;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  meetupLocation?: string;
  meetupTime?: string;
}

export interface MomoPaymentRequest {
  itemId: string;
  amountRwf: number;
  platformFeeRwf: number;
  sellerPayoutRwf: number;
  buyerPhone: string;
  method: 'ussd_push' | 'dial_code';
}
