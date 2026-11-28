CREATE TABLE `photo_votes` (
	`photo_id` text NOT NULL,
	`visitor_id` text NOT NULL,
	`vote` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	PRIMARY KEY(`photo_id`, `visitor_id`)
);
--> statement-breakpoint
CREATE INDEX `photo_votes_photo_idx` ON `photo_votes` (`photo_id`);