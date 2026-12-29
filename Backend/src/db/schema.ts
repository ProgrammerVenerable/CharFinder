import { pgTable, integer, text, primaryKey, index, check, pgEnum } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const statusEnum = pgEnum("status", ["pending", "approved", "rejected"]);

export const series = pgTable("series", {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    title: text("title").notNull(),
    alternativeTitles: text("alternative_titles").array().notNull().default([]),
    coverImageUrl: text("cover_image_url"),
    status: statusEnum("status").notNull().default("pending")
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
        status: statusEnum("status").notNull().default("pending")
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
