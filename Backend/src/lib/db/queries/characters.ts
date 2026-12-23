import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { characters, relationships } from "../schema.js";
import { getSeries } from "./series.js";

export async function getAllCharacters() {
    const [allCharacters, allRelationships] = await Promise.all([
        db.select().from(characters),
        db
            .select({
                characterId: relationships.characterId,
                relatedCharacterId: relationships.relatedCharacterId,
                relatedName: characters.name,
                type: relationships.type,
            })
            .from(relationships)
            .innerJoin(
                characters,
                eq(relationships.relatedCharacterId, characters.id),
            ),
    ]);

    return allCharacters.map((character) => ({
        ...character,
        relationships: allRelationships.filter(
            (r) => r.characterId === character.id,
        ),
    }));
}

export async function getCharactersForSeries(id: number) {
    const foundSeries = await getSeries(id);

    if (!foundSeries){
        return undefined;
    }

    const results = await db
        .select()
        .from(characters)
        .where(eq(characters.seriesId, id));
    
    return results;
}


export async function getCharacter(id: number) {
    const [character] = await db.select().from(characters).where(eq(characters.id, id));

    return character;
}