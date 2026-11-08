export type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  ENVIRONMENT: string;
  WEB_ORIGIN: string;
  JWT_SECRET: string;
};

export type Variables = {
  userId: string;
};

export type AppEnv = {
  Bindings: Bindings;
  Variables: Variables;
};

export type ListingResponse = {
  id: string;
  sellerId: string;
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
  createdAt: number | null;
  updatedAt: number | null;
  images: string[];
};
