CREATE TABLE `assigned_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`templateId` text NOT NULL,
	`clientId` text NOT NULL,
	`trainerId` text NOT NULL,
	`assignedDate` text NOT NULL,
	`scheduledDate` text,
	`notes` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`templateId`) REFERENCES `workout_templates`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`clientId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`trainerId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `client_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`trainerClientId` text NOT NULL,
	`amount` real NOT NULL,
	`dueDate` text NOT NULL,
	`paidDate` text,
	`status` text DEFAULT 'pending',
	`notes` text,
	`createdAt` text NOT NULL,
	FOREIGN KEY (`trainerClientId`) REFERENCES `trainer_clients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `trainer_clients` (
	`id` text PRIMARY KEY NOT NULL,
	`trainerId` text NOT NULL,
	`clientId` text NOT NULL,
	`startDate` text NOT NULL,
	`endDate` text,
	`status` text DEFAULT 'active',
	`createdAt` text NOT NULL,
	FOREIGN KEY (`trainerId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`clientId`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
ALTER TABLE `template_exercises` ADD `exerciseType` text NOT NULL;--> statement-breakpoint
ALTER TABLE `template_exercises` ADD `defaultDistance` real;--> statement-breakpoint
ALTER TABLE `template_exercises` ADD `defaultDuration` integer;--> statement-breakpoint
ALTER TABLE `users` ADD `role` text DEFAULT 'client';--> statement-breakpoint
ALTER TABLE `workout_sets` ADD `distance` real;--> statement-breakpoint
ALTER TABLE `workout_sets` ADD `duration` integer;--> statement-breakpoint
ALTER TABLE `workout_templates` ADD `category` text;--> statement-breakpoint
ALTER TABLE `workout_templates` ADD `isPublic` integer DEFAULT false;