import { eq, getTableColumns, inArray, asc, ilike, or, sql, and } from "drizzle-orm";
import { db } from "../index.js";
import { startsWithFirst, toSearchPattern } from "../search.js";
import { characters, relationships, series } from "../schema.js";
import { getSeries } from "./series.js";


// Matches characters whose name or aliases contain the search text.
// Returns undefined when there is no search, which where() and and() ignore.
function characterSearch(search: string) {
    if (!search) return undefined;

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
        .innerJoin(characters, eq(relationships.relatedCharacterId, characters.id))
        .where(inArray(relationships.characterId, ids));
}

export async function getAllCharacters(page: number, pageSize: number, search:string) {
    const where = characterSearch(search);

    const [ pageCharacters, total ] = await Promise.all([
        db
        .select({
            ...getTableColumns(characters),
            seriesTitle: series.title,
        })
        .from(characters)
        .where(where)
        .innerJoin(series, eq(characters.seriesId, series.id))
        .orderBy(startsWithFirst(characters.name, search), asc(characters.name), asc(characters.id)) // keeps pages consistent
        .limit(pageSize)
        .offset((page - 1) * pageSize),
        db.$count(characters, where),
    ]);

    const pageRelationships = await getRelationshipsFor(pageCharacters.map((c) => c.id));

    const items =  pageCharacters.map((character) => ({
        ...character,
        relationships: pageRelationships.filter((r) => r.characterId === character.id),
    }));

    return { items, page, pageSize, total };
}

export async function getCharactersForSeries(id: number, page: number, pageSize: number, search:string) {
    const foundSeries = await getSeries(id);

    if (!foundSeries) {
        return undefined;
    }

    const where = and(eq(characters.seriesId, id), characterSearch(search));

    const [ seriesCharacters, total ] = await Promise.all([
        db
        .select({
            ...getTableColumns(characters),
            seriesTitle: series.title,
        })
        .from(characters)
        .innerJoin(series, eq(characters.seriesId, series.id))
        .where(where)
        .orderBy(startsWithFirst(characters.name, search), asc(characters.name), asc(characters.id))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
        db.$count(characters, where)
    ])

    const seriesRelationships = await getRelationshipsFor(seriesCharacters.map((c) => c.id));

    const items =  seriesCharacters.map((character) => ({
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
            .where(eq(characters.id, id)),
        getRelationshipsFor([id]),
    ]);

    if (!character) {
        return undefined;
    }

    return { ...character, relationships: characterRelationships };
}
