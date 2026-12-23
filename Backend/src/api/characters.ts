import { Request, Response } from "express";
import { getAllCharacters, getCharacter, getCharactersForSeries } from "../lib/db/queries/characters.js";
import { error } from "node:console";

export async function handlerGetAllCharacters(req: Request, res: Response) {
    const characters = await getAllCharacters();

    res.status(200).json(characters);
}

export async function handlerGetCharactersForSeries(req: Request, res: Response){
    const { seriesId } = req.params;

    // 1. Check that it exists and is a single string (prevents array injection)
    if (typeof seriesId !== 'string' || seriesId.trim() === '') {
    return res.status(400).json({ error: "Series id must be a positive number" });
    }

    const parsedId = Number(seriesId);

    // 2. Check that it is an integer greater than 0
    if (!Number.isInteger(parsedId) || parsedId <= 0 || parsedId > 2_147_483_647) {
    return res.status(400).json({ error: "Series id must be a positive number" });
    }

    const characters = await getCharactersForSeries(parsedId);

    if (!characters) {
        return res.status(404).json({ error: "Series not found" })
    } else if (characters?.length === 0) {
        return res.status(200).json({message: "No characters in the series"});
    }

    res.status(200).json(characters);
}

export async function handlerGetCharacter(req: Request, res: Response) {
    const { id } = req.params;

    if (typeof id !== 'string' || id.trim() === '') {
    return res.status(400).json({ error: "Character id must be a positive number" });
    }

    const parsedId = Number(id);

    if (!Number.isInteger(parsedId) || parsedId <= 0 || parsedId > 2_147_483_647) {
        return res.status(400).json({ error: "Character id must be a positive number" });
    }

    const character = await getCharacter(parsedId);

    if (!character) {
        return res.status(404).json({ error: "character not found" })
    }

    res.status(200).json(character);
}