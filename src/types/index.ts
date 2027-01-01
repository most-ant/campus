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
  status: 'available' | 'completed';
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
}
