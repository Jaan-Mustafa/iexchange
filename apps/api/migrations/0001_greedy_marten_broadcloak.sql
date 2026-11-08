ALTER TABLE `listings` ADD `moderated_by` text REFERENCES users(id);--> statement-breakpoint
ALTER TABLE `listings` ADD `moderated_at` integer;--> statement-breakpoint
ALTER TABLE `listings` ADD `rejection_reason` text;