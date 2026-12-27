export type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  ENVIRONMENT: string;
  WEB_ORIGIN: string;
  JWT_SECRET: string;
  MEDIA_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
};

export type Variables = {
  userId: string;
  guestToken: string;
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};

export type ListingImageResponse = {
  id: string;
  url: string;
  thumbUrl: string;
  sortOrder: number;
};

export type ListingResponse = {
  id: string;
  sellerId: string;
  sellerType?: "dealer" | "individual";
  dealer?: { slug: string; shopName: string } | null;
  title: string;
  category: string;
  model: string;
  storage: string | null;
  color: string | null;
  condition: string;
  price: number;
  description: string | null;
  city: string;
  area: string | null;
  batteryHealth: number | null;
  activationLockFree: boolean | null;
  hasBill: boolean | null;
  hasWarranty: boolean | null;
  status: string;
  rejectionReason: string | null;
  distanceKm?: number;
  createdAt: number | null;
  updatedAt: number | null;
  images: ListingImageResponse[];
};
