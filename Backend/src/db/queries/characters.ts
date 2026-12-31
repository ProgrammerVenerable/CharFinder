import {
    eq,
    getTableColumns,
    inArray,
    asc,
    ilike,
    or,
    sql,
    and,
    count,
    ne,
} from "drizzle-orm";
import { db } from "../index.js";
import { startsWithFirst, toSearchPattern } from "../search.js";
import { characters, relationships, series } from "../schema.js";
import { getSeries } from "./series.js";

export type NewCharacter = typeof characters.$inferInsert;

// Matches characters whose name or aliases contain the search text.
// With no search, matches all characters.
function characterSearch(search: string) {
    if (!search) return undefined; // Drizzle ignores undefined conditions

    const pattern = toSearchPattern(search);
    return or(
        ilike(characters.name, pattern),
        sql`array_to_string(${characters.aliases}, ' | ') ILIKE ${pattern}`,
    );
}

// Loads the relationships of all the given characters in one query.
async function getRelationshipsFor(ids: number[]) {
    if (ids.length === 0) return [];

    return db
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
        .innerJoin(series, eq(characters.seriesId, series.id))
        .where(
            and(
                inArray(relationships.characterId, ids),
                eq(characters.status, "approved"),
                eq(series.status, "approved"),
            ),
        );
}

export async function getAllCharacters(
    page: number,
    pageSize: number,
    search: string,
) {
    const seriesApproved = eq(series.status, "approved");
    const where = and(
        eq(characters.status, "approved"),
        characterSearch(search),
        seriesApproved,
    );

    const [pageCharacters, [{ total }]] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .where(where)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .orderBy(
                startsWithFirst(characters.name, search),
                asc(characters.name),
                asc(characters.id),
            ) // keeps pages consistent
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db
            .select({ total: count() })
            .from(characters)
            .innerJoin(series, eq(series.id, characters.seriesId))
            .where(where),
    ]);

    const pageRelationships = await getRelationshipsFor(
        pageCharacters.map((c) => c.id),
    );

    const items = pageCharacters.map((character) => ({
        ...character,
        relationships: pageRelationships.filter(
            (r) => r.characterId === character.id,
        ),
    }));

    return { items, page, pageSize, total };
}

export async function getCharactersForSeries(
    id: number,
    page: number,
    pageSize: number,
    search: string,
    userId?: number,
) {
    const foundSeries = await getSeries(id, userId);

    if (!foundSeries) {
        return undefined;
    }
    const visible = userId
        ? or(
              eq(characters.status, "approved"),
              eq(characters.submittedBy, userId),
          )
        : eq(characters.status, "approved");

    const where = and(
        eq(characters.seriesId, id),
        visible,
        characterSearch(search),
    );

    const [seriesCharacters, [{ total }]] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(where)
            .orderBy(
                startsWithFirst(characters.name, search),
                asc(characters.name),
                asc(characters.id),
            )
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db
            .select({ total: count() })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(where),
    ]);

    const seriesRelationships = await getRelationshipsFor(
        seriesCharacters.map((c) => c.id),
    );

    const items = seriesCharacters.map((character) => ({
        ...character,
        relationships: seriesRelationships.filter(
            (r) => r.characterId === character.id,
        ),
    }));

    return { items, page, pageSize, total };
}

export async function getCharacter(id: number, userId?: number) {
    const visible = userId
        ? or(
              eq(characters.submittedBy, userId), // your own, always
              and(
                  eq(characters.status, "approved"),
                  ne(series.status, "rejected"),
              ), // approved characters only and series that are not rejected
          )
        : and(eq(characters.status, "approved"), eq(series.status, "approved")); // for all (logged in or not) show only approved

    const [[character], characterRelationships] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(and(eq(characters.id, id), visible)),
        getRelationshipsFor([id]),
    ]);

    if (!character) {
        return undefined;
    }

    return { ...character, relationships: characterRelationships };
}

export async function getCharactersForUser(
    userId: number,
    page: number,
    pageSize: number,
    search: string,
) {
    const where = and(
        eq(characters.submittedBy, userId),
        characterSearch(search),
    );

    const [seriesCharacters, [{ total }]] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(where)
            .orderBy(
                startsWithFirst(characters.name, search),
                asc(characters.name),
                asc(characters.id),
            )
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db
            .select({ total: count() })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(where),
    ]);

    const seriesRelationships = await getRelationshipsFor(
        seriesCharacters.map((c) => c.id),
    );

    const items = seriesCharacters.map((character) => ({
        ...character,
        relationships: seriesRelationships.filter(
            (r) => r.characterId === character.id,
        ),
    }));

    return { items, page, pageSize, total };
}

export async function addCharacter(character: NewCharacter) {
    const [newCharacter] = await db
        .insert(characters)
        .values(character)
        .returning();

    return newCharacter;
}
