ALTER TABLE `listings` ADD `latitude` real;--> statement-breakpoint
ALTER TABLE `listings` ADD `longitude` real;--> statement-breakpoint
ALTER TABLE `listings` ADD `geohash` text;--> statement-breakpoint
ALTER TABLE `listings` ADD `location_precision` text;--> statement-breakpoint
ALTER TABLE `listings` ADD `location_updated_at` integer;--> statement-breakpoint
CREATE INDEX `listings_geo_idx` ON `listings` (`latitude`,`longitude`);