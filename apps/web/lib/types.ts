export type ListingImage = {
  id: string;
  url: string;
  thumbUrl: string;
  sortOrder: number;
};

export type Listing = {
  id: string;
  sellerId: string;
  sellerType?: "dealer" | "individual";
  dealer?: { slug: string; shopName: string } | null;
  title: string;
  category: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: "like_new" | "excellent" | "good" | "fair";
  price: number;
  description: string | null;
  city: string;
  area: string | null;
  batteryHealth: number | null;
  activationLockFree: boolean | null;
  hasBill: boolean | null;
  hasWarranty: boolean | null;
  status: string;
  distanceKm?: number;
  rejectionReason?: string | null;
  moderatedAt?: number | null;
  createdAt: number | null;
  updatedAt: number | null;
  images: ListingImage[];
};

export type Seller = {
  id: string;
  name: string | null;
  phone: string | null;
  phoneVisible: boolean;
  phoneMasked: string | null;
  role: string;
  sellerType: "dealer" | "individual";
  verifiedAt: number | null;
  dealer: { slug: string; shopName: string } | null;
};

export type ListingDetail = Listing & {
  seller: Seller | null;
};

export type ListingsResponse = {
  items: Listing[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};

export type DealerProfile = {
  id: string;
  slug: string;
  shopName: string;
  address: string | null;
  city: string;
  area: string | null;
  verifiedAt: number | null;
  userId: string;
  userName: string | null;
};

export type DealerResponse = {
  dealer: DealerProfile;
  items: Listing[];
};

export type ChatListing = {
  id: string;
  title: string;
  price: number;
  status: string;
};

export type ConversationSummary = {
  id: string;
  listing: ChatListing | null;
  other: { id: string; name: string | null } | null;
  lastMessageAt: number | null;
  lastMessagePreview: string | null;
  unread: number;
};

export type ChatMessage = {
  id: string;
  body: string;
  senderId: string | null;
  senderRole?: "buyer" | "seller";
  clientId: string;
  createdAt: number | null;
};
