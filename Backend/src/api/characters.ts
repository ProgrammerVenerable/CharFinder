import { Request, Response } from "express";
import { getAllCharacters, getCharacter, getCharactersForSeries } from "../db/queries/characters.js";

export async function handlerGetAllCharacters(req: Request, res: Response) {
    const page = Number(req.query.page ?? 1);

    if (!Number.isInteger(page) || page <= 0 || page > 100_000) {
        return res.status(400).json({ error: "Page must be a positive number" });
    }

    const characters = await getAllCharacters(page, 20);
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
        return res.status(404).json({ error: "Character not found" })
    }

    res.status(200).json(character);
}