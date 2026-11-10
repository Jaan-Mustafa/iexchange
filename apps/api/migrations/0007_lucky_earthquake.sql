CREATE TABLE `guide_comments` (
	`id` text PRIMARY KEY NOT NULL,
	`guide_slug` text NOT NULL,
	`user_id` text NOT NULL,
	`parent_id` text,
	`body` text NOT NULL,
	`status` text DEFAULT 'approved' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`parent_id`) REFERENCES `guide_comments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `guide_comments_slug_idx` ON `guide_comments` (`guide_slug`,`status`,`created_at`);--> statement-breakpoint
CREATE INDEX `guide_comments_parent_idx` ON `guide_comments` (`parent_id`);