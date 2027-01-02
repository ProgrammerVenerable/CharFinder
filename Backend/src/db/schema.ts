import { pgTable, integer, text, primaryKey, index, check, pgEnum, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const statusEnum = pgEnum("status", ["pending", "approved", "rejected"]);

export const series = pgTable("series", {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    alternativeTitles: text("alternative_titles").array().notNull().default([]),
    coverImageUrl: text("cover_image_url"),
    status: statusEnum("status").notNull().default("pending"),
    submittedBy: integer("submitted_by").references(() => users.id, { onDelete: "set null" }),
});

export const characters = pgTable(
    "characters",
    {
        id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
        seriesId: integer("series_id")
            .notNull()
            .references(() => series.id, { onDelete: "cascade" }),
        name: text("name").notNull(),
        aliases: text("aliases").array().notNull().default([]),
        role: text("role"),
        summary: text("summary").notNull(),
        firstAppearanceChapter: integer("first_appearance_chapter").notNull(),
        organisation: text("organisation").array().notNull().default([]),
        race: text("race"),
        imageUrl: text("image_url"),
        status: statusEnum("status").notNull().default("pending"),
        submittedBy: integer("submitted_by").references(() => users.id, { onDelete: "set null" }),
    },
    (t) => [index("characters_series_id_idx").on(t.seriesId)],
);

export const relationships = pgTable(
    "relationships",
    {
        characterId: integer("character_id")
            .notNull()
            .references(() => characters.id, { onDelete: "cascade" }),
        relatedCharacterId: integer("related_character_id")
            .notNull()
            .references(() => characters.id, { onDelete: "cascade" }),
        type: text("type").notNull(),
    },
    (t) => [
        primaryKey({ columns: [t.characterId, t.relatedCharacterId, t.type] }),
        index("relationships_related_idx").on(t.relatedCharacterId),
        check("no_self_relationship", sql`${t.characterId} <> ${t.relatedCharacterId}`),
    ],
);

export const roleEnum = pgEnum("role", ["user", "admin"]);

export const users = pgTable("users", {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    email: text("email").notNull().unique(),
    username: text("username").notNull().unique(),
    hashedPassword: text("hashed_password").notNull(),
    role: roleEnum("role").notNull().default("user"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const sessions = pgTable("sessions", {
    tokenHash: text("token_hash").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index("sessions_user_id_idx").on(t.userId)]);

export const seriesProviderEnum = pgEnum(
    "series_provider",
    ["mangadex"]  // Enum so as to later add more providers
);

export const seriesExternalIds = pgTable(
    "series_external_ids",
    {
        seriesId: integer("series_id")
            .notNull()
            .references(() => series.id, { onDelete: "cascade" }),

        provider: seriesProviderEnum("provider").notNull(),

        externalId: text("external_id").notNull(),
    },
    (t) => [
        primaryKey({
            columns: [t.provider, t.externalId],
        }),
        index("series_external_ids_series_id_idx").on(t.seriesId),
    ],
);