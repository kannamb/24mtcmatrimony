import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phone: text("phone").notNull().unique(),
  name: text("name").notNull(),
  password: text("password"),
  age: integer("age"),
  gender: text("gender"),
  dateOfBirth: text("date_of_birth"),
  manai: text("manai"),
  religion: text("religion").default("Hindu"),
  caste: text("caste").default("24 Manai Telugu Chettiar"),
  subcaste: text("subcaste"),
  education: text("education"),
  occupation: text("occupation"),
  salary: text("salary"),
  location: text("location"),
  email: text("email"),
  about: text("about"),
  height: text("height"),
  weight: text("weight"),
  eatingHabits: text("eating_habits"),
  horoscopeUrl: text("horoscope_url"),
  profilePhotos: text("profile_photos").array().default(sql`'{}'::text[]`),
  govtDocUrl: text("govt_doc_url"),
  govtDocVerified: boolean("govt_doc_verified").default(false),
  isApproved: boolean("is_approved").default(false),
  isBlocked: boolean("is_blocked").default(false),
  isProfileComplete: boolean("is_profile_complete").default(false),
  role: text("role").default("user"),
  plan: text("plan").default("free"),
  mobileViewedIds: text("mobile_viewed_ids").array().default(sql`'{}'::text[]`),
  createdAt: timestamp("created_at").defaultNow(),
});

// Interests table
export const interests = pgTable("interests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromUserId: varchar("from_user_id").notNull().references(() => users.id),
  toUserId: varchar("to_user_id").notNull().references(() => users.id),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Matches table
export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: varchar("user1_id").notNull().references(() => users.id),
  user2Id: varchar("user2_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull().references(() => matches.id),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reports table
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reporterId: varchar("reporter_id").notNull().references(() => users.id),
  reportedId: varchar("reported_id").notNull().references(() => users.id),
  reason: text("reason").notNull(),
  description: text("description"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Favourites table
export const favourites = pgTable("favourites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  favouriteUserId: varchar("favourite_user_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  isApproved: true,
  isBlocked: true,
  isProfileComplete: true,
  role: true,
});

export const insertInterestSchema = createInsertSchema(interests).omit({ id: true, createdAt: true, status: true });
export const insertMatchSchema = createInsertSchema(matches).omit({ id: true, createdAt: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true, isRead: true });
export const insertReportSchema = createInsertSchema(reports).omit({ id: true, createdAt: true, status: true });
export const insertFavouriteSchema = createInsertSchema(favourites).omit({ id: true, createdAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertInterest = z.infer<typeof insertInterestSchema>;
export type Interest = typeof interests.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertFavourite = z.infer<typeof insertFavouriteSchema>;
export type Favourite = typeof favourites.$inferSelect;

// Plan definitions
export const PLANS = {
  free: {
    name: "Free",
    price: "₹0",
    phoneLimit: 0,
    canMessage: false,
    features: ["Browse all profiles", "Send interests", "Save favourites"],
    locked: ["Phone numbers hidden", "No messaging"],
  },
  silver: {
    name: "Silver",
    price: "₹999/yr",
    phoneLimit: 10,
    canMessage: false,
    features: ["Browse all profiles", "Send interests", "Save favourites", "View 10 phone numbers"],
    locked: ["No messaging"],
  },
  gold: {
    name: "Gold",
    price: "₹1,999/yr",
    phoneLimit: Infinity,
    canMessage: true,
    features: ["Browse all profiles", "Send interests", "Save favourites", "Unlimited phone numbers", "Message matches"],
    locked: [],
  },
} as const;

export type PlanType = keyof typeof PLANS;

// 24 Manai Telugu Chettiar Community Data
export const MANAI_LIST = ["8 Veedu", "16 Veedu"];

export const MANAI_GROUPS = {
  "8 Veedu": ["8 Veedu"],
  "16 Veedu": ["16 Veedu"],
};

export const EDUCATION_OPTIONS = [
  "High School / SSLC", "Higher Secondary / HSC", "Diploma",
  "B.E / B.Tech", "B.Sc", "B.Com", "B.A", "BBA",
  "M.E / M.Tech", "M.Sc", "M.Com", "M.A", "MBA",
  "Medical (MBBS / MD)", "Law (LLB / LLM)", "PhD", "Other"
];

export const SALARY_RANGES = [
  "Below ₹2 LPA", "₹2–5 LPA", "₹5–10 LPA",
  "₹10–20 LPA", "₹20–50 LPA", "Above ₹50 LPA"
];

export const LOCATIONS = [
  "Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli",
  "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul",
  "Thanjavur", "Tiruppur", "Kancheepuram", "Cuddalore", "Nagapattinam",
  "Bangalore", "Mumbai", "Delhi", "Hyderabad", "Pune",
  "Kolkata", "Kochi", "Chennai Suburbs", "Other"
];

export const HEIGHT_OPTIONS = [
  "4'5\"", "4'6\"", "4'7\"", "4'8\"", "4'9\"", "4'10\"", "4'11\"",
  "5'0\"", "5'1\"", "5'2\"", "5'3\"", "5'4\"", "5'5\"", "5'6\"",
  "5'7\"", "5'8\"", "5'9\"", "5'10\"", "5'11\"",
  "6'0\"", "6'1\"", "6'2\"", "6'3\"", "6'4\"", "6'5\"",
];

export const WEIGHT_OPTIONS = [
  "40 kg", "45 kg", "50 kg", "55 kg", "60 kg", "65 kg", "70 kg",
  "75 kg", "80 kg", "85 kg", "90 kg", "95 kg", "100 kg", "105 kg", "110 kg",
];

export const EATING_HABITS = ["Vegetarian", "Non-Vegetarian", "Eggetarian", "Vegan", "Occasionally Non-Veg"];

export const RELIGIONS = ["Hindu", "Christian", "Muslim", "Jain", "Buddhist", "Other"];

export const CASTES: Record<string, string[]> = {
  Hindu: ["24 Manai Telugu Chettiar", "Brahmin", "Mudaliar", "Vellalar", "Nadar", "Other"],
  Christian: ["Roman Catholic", "CSI", "Other"],
  Muslim: ["Sunni", "Shia", "Other"],
  Jain: ["Digambara", "Shvetambara", "Other"],
  Buddhist: ["Other"],
  Other: ["Other"],
};
