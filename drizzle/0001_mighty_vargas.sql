CREATE TYPE "public"."documentation_entity_type" AS ENUM('company', 'officer');--> statement-breakpoint
CREATE TYPE "public"."entity_type" AS ENUM('person', 'company');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('admin', 'user');--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" text PRIMARY KEY NOT NULL,
	"officer_id" text NOT NULL,
	"company_number" text NOT NULL,
	"role" text,
	"appointed_on" date,
	"resigned_on" date
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"company_number" text PRIMARY KEY NOT NULL,
	"name" text,
	"status" text,
	"incorporation_date" date,
	"sic_codes" text,
	"last_synced" timestamp
);
--> statement-breakpoint
CREATE TABLE "documentation_urls" (
	"id" text PRIMARY KEY NOT NULL,
	"entity_type" "documentation_entity_type",
	"entity_id" text,
	"source_url" text,
	"added_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "officers" (
	"officer_id" text PRIMARY KEY NOT NULL,
	"name" text,
	"date_of_birth" date,
	"nationality" text,
	"risk_score" integer,
	"last_checked" timestamp
);
--> statement-breakpoint
CREATE TABLE "risk_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"company_number" text,
	"officer_id" text,
	"risk_score" integer,
	"report_json" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sanctions" (
	"id" text PRIMARY KEY NOT NULL,
	"source" text,
	"entity_name" text,
	"entity_type" "entity_type",
	"risk_flag" boolean,
	"last_synced" timestamp
);
--> statement-breakpoint
CREATE TABLE "watchlist" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"company_number" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" "role" DEFAULT 'user';--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "password_hash" text;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_officer_id_officers_officer_id_fk" FOREIGN KEY ("officer_id") REFERENCES "public"."officers"("officer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_company_number_companies_company_number_fk" FOREIGN KEY ("company_number") REFERENCES "public"."companies"("company_number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_reports" ADD CONSTRAINT "risk_reports_company_number_companies_company_number_fk" FOREIGN KEY ("company_number") REFERENCES "public"."companies"("company_number") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "risk_reports" ADD CONSTRAINT "risk_reports_officer_id_officers_officer_id_fk" FOREIGN KEY ("officer_id") REFERENCES "public"."officers"("officer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watchlist" ADD CONSTRAINT "watchlist_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watchlist" ADD CONSTRAINT "watchlist_company_number_companies_company_number_fk" FOREIGN KEY ("company_number") REFERENCES "public"."companies"("company_number") ON DELETE no action ON UPDATE no action;