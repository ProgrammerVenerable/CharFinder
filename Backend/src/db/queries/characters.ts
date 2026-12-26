import { eq, getTableColumns, inArray, asc } from "drizzle-orm";
import { db } from "../index.js";
import { characters, relationships, series } from "../schema.js";
import { getSeries } from "./series.js";

export async function getAllCharacters(page: number, pageSize: number) {
    const pageCharacters = await db
        .select({
            ...getTableColumns(characters),
            seriesTitle: series.title,
        })
        .from(characters)
        .innerJoin(series, eq(characters.seriesId, series.id))
        .orderBy(asc(characters.id)) // keeps pages consistent
        .limit(pageSize)
        .offset((page - 1) * pageSize);

    const ids = pageCharacters.map((c) => c.id);

    const pageRelationships = await db
        .select({
            characterId: relationships.characterId,
            relatedCharacterId: relationships.relatedCharacterId,
            relatedName: characters.name,
            relatedImageUrl: characters.imageUrl,
            type: relationships.type,
        })
        .from(relationships)
        .innerJoin(characters, eq(relationships.relatedCharacterId, characters.id))
        .where(inArray(relationships.characterId, ids));

    return pageCharacters.map((character) => ({
        ...character,
        relationships: pageRelationships.filter((r) => r.characterId === character.id),
    }));
}

export async function getCharactersForSeries(id: number) {
    const foundSeries = await getSeries(id);

    if (!foundSeries) {
        return undefined;
    }

    const seriesCharacters = await db
        .select({
            ...getTableColumns(characters),
            seriesTitle: series.title,
        })
        .from(characters)
        .innerJoin(series, eq(characters.seriesId, series.id))
        .where(eq(characters.seriesId, id));

    const ids = seriesCharacters.map((c) => c.id);

    const seriesRelationships = await db
        .select({
            characterId: relationships.characterId,
            relatedCharacterId: relationships.relatedCharacterId,
            relatedName: characters.name,
            relatedImageUrl: characters.imageUrl,
            type: relationships.type,
        })
        .from(relationships)
        .innerJoin(characters, eq(relationships.relatedCharacterId, characters.id))
        .where(inArray(relationships.characterId, ids));

    return seriesCharacters.map((character) => ({
        ...character,
        relationships: seriesRelationships.filter(
            (r) => r.characterId === character.id,
        ),
    }));
}

export async function getCharacter(id: number) {
    const [[character], characterRelationships] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(eq(characters.id, id)),
        db
            .select({
                characterId: relationships.characterId,
                relatedCharacterId: relationships.relatedCharacterId,
                relatedName: characters.name,
                relatedImageUrl: characters.imageUrl,
                type: relationships.type,
            })
            .from(relationships)
            .innerJoin(
                characters,
                eq(relationships.relatedCharacterId, characters.id),
            )
            .where(eq(relationships.characterId, id)),
    ]);

    if (!character) {
        return undefined;
    }

    return { ...character, relationships: characterRelationships };
}
