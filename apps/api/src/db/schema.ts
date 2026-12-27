import { sql } from "drizzle-orm";
import type { AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const now = sql`(unixepoch())`;

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email"),
    googleId: text("google_id"),
    phone: text("phone"),
    name: text("name"),
    passwordHash: text("password_hash"),
    role: text("role", { enum: ["buyer", "seller", "dealer", "admin"] })
      .notNull()
      .default("buyer"),
    showPhone: integer("show_phone", { mode: "boolean" })
      .notNull()
      .default(false),
    verifiedAt: integer("verified_at", { mode: "timestamp" }),
    bannedAt: integer("banned_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    uniqueIndex("users_email_idx").on(table.email),
    uniqueIndex("users_google_idx").on(table.googleId),
    uniqueIndex("users_phone_idx").on(table.phone),
  ],
);

export const dealers = sqliteTable(
  "dealers",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    shopName: text("shop_name").notNull(),
    address: text("address"),
    city: text("city").notNull().default("Bangalore"),
    area: text("area"),
    gst: text("gst"),
    verifiedAt: integer("verified_at", { mode: "timestamp" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [uniqueIndex("dealers_slug_idx").on(table.slug)],
);

export const listings = sqliteTable(
  "listings",
  {
    id: text("id").primaryKey(),
    sellerId: text("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    category: text("category", {
      enum: [
        "iphones",
        "macbooks",
        "ipads",
        "watches",
        "airpods",
        "accessories",
      ],
    }).notNull(),
    model: text("model").notNull(),
    storage: text("storage"),
    color: text("color"),
    condition: text("condition", {
      enum: ["like_new", "excellent", "good", "fair"],
    }).notNull(),
    price: integer("price").notNull(),
    description: text("description"),
    city: text("city").notNull().default("Bangalore"),
    area: text("area"),
    lat: text("lat"),
    lng: text("lng"),
    latitude: real("latitude"),
    longitude: real("longitude"),
    geohash: text("geohash"),
    locationPrecision: text("location_precision", {
      enum: ["area", "city"],
    }),
    locationUpdatedAt: integer("location_updated_at", { mode: "timestamp" }),
    batteryHealth: integer("battery_health"),
    activationLockFree: integer("activation_lock_free", { mode: "boolean" }),
    hasBill: integer("has_bill", { mode: "boolean" }),
    hasWarranty: integer("has_warranty", { mode: "boolean" }),
    status: text("status", {
      enum: [
        "draft",
        "pending_review",
        "active",
        "sold",
        "removed",
        "rejected",
        "expired",
      ],
    })
      .notNull()
      .default("pending_review"),
    moderatedBy: text("moderated_by").references(() => users.id, {
      onDelete: "set null",
    }),
    moderatedAt: integer("moderated_at", { mode: "timestamp" }),
    rejectionReason: text("rejection_reason"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    index("listings_status_idx").on(table.status),
    index("listings_category_idx").on(table.category),
    index("listings_city_idx").on(table.city),
    index("listings_seller_idx").on(table.sellerId),
    index("listings_price_idx").on(table.price),
    index("listings_geo_idx").on(table.latitude, table.longitude),
  ],
);

export const listingImages = sqliteTable(
  "listing_images",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    r2Key: text("r2_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("listing_images_listing_idx").on(table.listingId)],
);

export const favorites = sqliteTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    uniqueIndex("favorites_user_listing_idx").on(
      table.userId,
      table.listingId,
    ),
  ],
);

export const reports = sqliteTable(
  "reports",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    reporterId: text("reporter_id").references(() => users.id, {
      onDelete: "set null",
    }),
    reason: text("reason", {
      enum: [
        "counterfeit",
        "stolen_or_locked",
        "wrong_category",
        "spam",
        "offensive",
        "other",
      ],
    }).notNull(),
    notes: text("notes"),
    status: text("status", { enum: ["open", "resolved", "dismissed"] })
      .notNull()
      .default("open"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [index("reports_status_idx").on(table.status)],
);

export const contactEvents = sqliteTable(
  "contact_events",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    guestToken: text("guest_token"),
    channel: text("channel", { enum: ["whatsapp", "call", "chat"] }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [index("contact_events_listing_idx").on(table.listingId)],
);

export const uploadEvents = sqliteTable(
  "upload_events",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    index("upload_events_user_idx").on(table.userId, table.createdAt),
  ],
);

export const conversations = sqliteTable(
  "conversations",
  {
    id: text("id").primaryKey(),
    listingId: text("listing_id")
      .notNull()
      .references(() => listings.id, { onDelete: "cascade" }),
    buyerId: text("buyer_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    guestToken: text("guest_token"),
    sellerId: text("seller_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    buyerLastReadAt: integer("buyer_last_read_at", { mode: "timestamp" }),
    sellerLastReadAt: integer("seller_last_read_at", { mode: "timestamp" }),
    lastMessageAt: integer("last_message_at", { mode: "timestamp" })
      .notNull()
      .default(now),
    lastMessagePreview: text("last_message_preview"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    uniqueIndex("conversations_listing_buyer_idx").on(
      table.listingId,
      table.buyerId,
    ),
    index("conversations_buyer_idx").on(table.buyerId, table.lastMessageAt),
    index("conversations_seller_idx").on(table.sellerId, table.lastMessageAt),
    index("conversations_buyer_created_idx").on(
      table.buyerId,
      table.createdAt,
    ),
    index("conversations_guest_idx").on(table.guestToken),
  ],
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: text("sender_id").references(() => users.id, {
      onDelete: "cascade",
    }),
    senderRole: text("sender_role", { enum: ["buyer", "seller"] })
      .notNull()
      .default("buyer"),
    body: text("body").notNull(),
    clientId: text("client_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    uniqueIndex("messages_conversation_client_idx").on(
      table.conversationId,
      table.clientId,
    ),
    index("messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
      table.id,
    ),
    index("messages_sender_created_idx").on(table.senderId, table.createdAt),
  ],
);

export const conversationReports = sqliteTable(
  "conversation_reports",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    messageId: text("message_id").references(() => messages.id, {
      onDelete: "set null",
    }),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: text("reason", {
      enum: [
        "counterfeit",
        "stolen_or_locked",
        "wrong_category",
        "spam",
        "offensive",
        "other",
      ],
    }).notNull(),
    notes: text("notes"),
    status: text("status", { enum: ["open", "resolved", "dismissed"] })
      .notNull()
      .default("open"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    index("conversation_reports_status_idx").on(table.status, table.createdAt),
  ],
);

export const guideComments = sqliteTable(
  "guide_comments",
  {
    id: text("id").primaryKey(),
    guideSlug: text("guide_slug").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: text("parent_id").references(
      (): AnySQLiteColumn => guideComments.id,
      { onDelete: "cascade" },
    ),
    body: text("body").notNull(),
    status: text("status", { enum: ["approved", "hidden"] })
      .notNull()
      .default("approved"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(now),
  },
  (table) => [
    index("guide_comments_slug_idx").on(
      table.guideSlug,
      table.status,
      table.createdAt,
    ),
    index("guide_comments_parent_idx").on(table.parentId),
  ],
);
