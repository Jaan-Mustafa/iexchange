PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_conversations` (
	`id` text PRIMARY KEY NOT NULL,
	`listing_id` text NOT NULL,
	`buyer_id` text,
	`guest_token` text,
	`seller_id` text NOT NULL,
	`buyer_last_read_at` integer,
	`seller_last_read_at` integer,
	`last_message_at` integer DEFAULT (unixepoch()) NOT NULL,
	`last_message_preview` text,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`listing_id`) REFERENCES `listings`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`buyer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`seller_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_conversations`("id", "listing_id", "buyer_id", "guest_token", "seller_id", "buyer_last_read_at", "seller_last_read_at", "last_message_at", "last_message_preview", "created_at") SELECT "id", "listing_id", "buyer_id", "guest_token", "seller_id", "buyer_last_read_at", "seller_last_read_at", "last_message_at", "last_message_preview", "created_at" FROM `conversations`;--> statement-breakpoint
DROP TABLE `conversations`;--> statement-breakpoint
ALTER TABLE `__new_conversations` RENAME TO `conversations`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `conversations_listing_buyer_idx` ON `conversations` (`listing_id`,`buyer_id`);--> statement-breakpoint
CREATE INDEX `conversations_buyer_idx` ON `conversations` (`buyer_id`,`last_message_at`);--> statement-breakpoint
CREATE INDEX `conversations_seller_idx` ON `conversations` (`seller_id`,`last_message_at`);--> statement-breakpoint
CREATE INDEX `conversations_buyer_created_idx` ON `conversations` (`buyer_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `conversations_guest_idx` ON `conversations` (`guest_token`);--> statement-breakpoint
CREATE TABLE `__new_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`conversation_id` text NOT NULL,
	`sender_id` text,
	`sender_role` text DEFAULT 'buyer' NOT NULL,
	`body` text NOT NULL,
	`client_id` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`conversation_id`) REFERENCES `conversations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_messages`("id", "conversation_id", "sender_id", "sender_role", "body", "client_id", "created_at") SELECT "id", "conversation_id", "sender_id", "sender_role", "body", "client_id", "created_at" FROM `messages`;--> statement-breakpoint
UPDATE `__new_messages` SET `sender_role` = 'seller' WHERE `sender_id` IS NOT NULL AND `sender_id` <> (SELECT `buyer_id` FROM `conversations` WHERE `conversations`.`id` = `__new_messages`.`conversation_id`);--> statement-breakpoint
DROP TABLE `messages`;--> statement-breakpoint
ALTER TABLE `__new_messages` RENAME TO `messages`;--> statement-breakpoint
CREATE UNIQUE INDEX `messages_conversation_client_idx` ON `messages` (`conversation_id`,`client_id`);--> statement-breakpoint
CREATE INDEX `messages_conversation_created_idx` ON `messages` (`conversation_id`,`created_at`,`id`);--> statement-breakpoint
CREATE INDEX `messages_sender_created_idx` ON `messages` (`sender_id`,`created_at`);--> statement-breakpoint
ALTER TABLE `contact_events` ADD `guest_token` text;