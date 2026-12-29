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
} from "drizzle-orm";
import { db } from "../index.js";
import { startsWithFirst, toSearchPattern } from "../search.js";
import { characters, relationships, series } from "../schema.js";
import { getSeries } from "./series.js";

// Matches characters whose name or aliases contain the search text.
// With no search, matches all approved characters.
function characterSearch(search: string) {
    const approved = eq(characters.status, "approved");
    if (!search) return approved;

    const pattern = toSearchPattern(search);
    return and(
        approved,
        or(
            ilike(characters.name, pattern),
            sql`array_to_string(${characters.aliases}, ' | ') ILIKE ${pattern}`,
        ),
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
    const where = and(characterSearch(search), seriesApproved);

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
) {
    const foundSeries = await getSeries(id);

    if (!foundSeries) {
        return undefined;
    }
    const seriesApproved = eq(series.status, "approved");
    const where = and(
        eq(characters.seriesId, id),
        characterSearch(search),
        seriesApproved,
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

export async function getCharacter(id: number) {
    const [[character], characterRelationships] = await Promise.all([
        db
            .select({
                ...getTableColumns(characters),
                seriesTitle: series.title,
            })
            .from(characters)
            .innerJoin(series, eq(characters.seriesId, series.id))
            .where(and(
                eq(characters.id, id), 
                eq(characters.status, "approved"),
                eq(series.status, "approved")
            ),
            ),
        getRelationshipsFor([id]),
    ]);

    if (!character) {
        return undefined;
    }

    return { ...character, relationships: characterRelationships };
}
