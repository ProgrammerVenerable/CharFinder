import { Request, Response } from "express";
import { getAllCharacters, getCharacter, getCharactersForSeries, getCharactersForUser } from "../db/queries/characters.js";
import { parseIdParam, parseListQuery } from "./validate.js";

export async function handlerGetAllCharacters(req: Request, res: Response) {
    const query = parseListQuery(req.query);
    if (!query.ok) {
        return res.status(400).json({ error: query.error });
    }

    const characters = await getAllCharacters(query.page, 20, query.search);
    res.status(200).json(characters);
}

export async function handlerGetCharactersForSeries(req: Request, res: Response){
    const param = parseIdParam(req.params);

    if (!param.ok) {
        return res.status(400).json({ error: param.error })
    }

    const parsedId = param.id

    const query = parseListQuery(req.query);
    if (!query.ok) {
        return res.status(400).json({ error: query.error });
    }

    const characters = await getCharactersForSeries(parsedId, query.page, 20, query.search);

    if (!characters) {
        return res.status(404).json({ error: "Series not found" })
    } 

    res.status(200).json(characters);
}

export async function handlerGetCharacter(req: Request, res: Response) {
    const param = parseIdParam(req.params);

    if (!param.ok) {
        return res.status(400).json({ error: param.error })
    }

    const parsedId = param.id

    const character = await getCharacter(parsedId);

    if (!character) {
        return res.status(404).json({ error: "Character not found" })
    }

    res.status(200).json(character);
}

export async function handlerUserCharacterSubmissions(req: Request, res: Response) {
    const query = parseListQuery(req.query);
    if (!query.ok) {
        return res.status(400).json({ error: query.error });
    }
    const user = req.user!;
    
    const characters = await getCharactersForUser(user.id, query.page, 20, query.search);
    res.status(200).json(characters);
}