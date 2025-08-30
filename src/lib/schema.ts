import { pgTable, text, timestamp, boolean, integer, date, jsonb, pgEnum } from "drizzle-orm/pg-core";

// Enums
export const roleEnum = pgEnum("role", ["admin", "user"]);
export const entityTypeEnum = pgEnum("entity_type", ["person", "company"]);
export const documentationEntityTypeEnum = pgEnum("documentation_entity_type", ["company", "officer"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified"),
  image: text("image"),
  role: roleEnum("role").default("user"),
  passwordHash: text("password_hash"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

// Compliance-related tables based on DB.md specifications

export const companies = pgTable("companies", {
  companyNumber: text("company_number").primaryKey(),
  name: text("name"),
  status: text("status"),
  incorporationDate: date("incorporation_date"),
  sicCodes: text("sic_codes"),
  lastSynced: timestamp("last_synced"),
});

export const officers = pgTable("officers", {
  officerId: text("officer_id").primaryKey(), // Internal ID
  personNumber: text("person_number").unique(), // Official Companies House identifier
  name: text("name").notNull(),
  etag: text("etag"), // For API consistency and caching
  dateOfBirth: jsonb("date_of_birth"), // {day?, month, year}
  nationality: text("nationality"),
  countryOfResidence: text("country_of_residence"),
  occupation: text("occupation"),
  formerNames: jsonb("former_names"), // Array of {forenames?, surname?}
  identification: jsonb("identification"), // Corporate officer identification
  contactDetails: jsonb("contact_details"), // {contact_name?}
  isPre1992Appointment: boolean("is_pre_1992_appointment"),
  riskScore: integer("risk_score"), // Custom risk analysis field
  lastChecked: timestamp("last_checked").notNull().defaultNow(),
});

export const officerAddresses = pgTable("officer_addresses", {
  id: text("id").primaryKey(),
  officerId: text("officer_id")
    .notNull()
    .references(() => officers.officerId),
  addressType: text("address_type").notNull(), // 'service' or 'principal'
  addressLine1: text("address_line_1"),
  addressLine2: text("address_line_2"),
  careOf: text("care_of"),
  premises: text("premises"),
  poBox: text("po_box"),
  locality: text("locality"),
  region: text("region"),
  postalCode: text("postal_code"),
  country: text("country"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey(),
  officerId: text("officer_id")
    .notNull()
    .references(() => officers.officerId),
  companyNumber: text("company_number")
    .notNull()
    .references(() => companies.companyNumber),
  role: text("role"),
  appointedOn: date("appointed_on"),
  resignedOn: date("resigned_on"),
});

export const riskReports = pgTable("risk_reports", {
  id: text("id").primaryKey(),
  companyNumber: text("company_number")
    .references(() => companies.companyNumber),
  officerId: text("officer_id")
    .references(() => officers.officerId),
  riskScore: integer("risk_score"),
  reportJson: jsonb("report_json"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const watchlist = pgTable("watchlist", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  companyNumber: text("company_number")
    .notNull()
    .references(() => companies.companyNumber),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sanctions = pgTable("sanctions", {
  id: text("id").primaryKey(),
  source: text("source"), // e.g., OpenSanctions
  entityName: text("entity_name"),
  entityType: entityTypeEnum("entity_type"),
  riskFlag: boolean("risk_flag"),
  lastSynced: timestamp("last_synced"),
});

export const documentationUrls = pgTable("documentation_urls", {
  id: text("id").primaryKey(),
  entityType: documentationEntityTypeEnum("entity_type"),
  entityId: text("entity_id"),
  sourceUrl: text("source_url"),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

export const searchHistory = pgTable("search_history", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  searchQuery: text("search_query").notNull(),
  companyNumber: text("company_number")
    .references(() => companies.companyNumber),
  companyName: text("company_name"),
  searchedAt: timestamp("searched_at").notNull().defaultNow(),
});
