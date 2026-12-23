import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { characters, relationships } from "../schema.js";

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
            .innerJoin(characters, eq(relationships.relatedCharacterId, characters.id)),
    ]);

    return allCharacters.map((character) => ({
        ...character,
        relationships: allRelationships.filter((r) => r.characterId === character.id),
    }));
}

