import { Request, Response } from "express";
import { addCharacter, getAllCharacters, getCharacter, getCharactersForSeries, getCharactersForUser } from "../db/queries/characters.js";
import { parseIdParam, parseListQuery } from "./validate.js";
import { BadRequestError, ConflictError, NotFoundError } from "./errors.js";
import { getSeries } from "../db/queries/series.js";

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

    const characters = await getCharactersForSeries(parsedId, query.page, 20, query.search, req.user?.id);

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

    const character = await getCharacter(parsedId, req.user?.id);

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

const MAX_INT = 2_147_483_647;

function parsePositiveInt(value: unknown, field: string): number {
    if (typeof value !== "number" || !Number.isInteger(value) || value <= 0 || value > MAX_INT) {
        throw new BadRequestError(`${field} must be a positive whole number`);
    }
    return value;
}

function parseCharacterSubmission(body: unknown) {
    if (typeof body !== "object" || body === null) {
        throw new BadRequestError("Request body must be a JSON object");
    }

    const { name, summary, firstAppearanceChapter } = body as Record<string, unknown>;
    const validChapter = parsePositiveInt(firstAppearanceChapter, "firstAppearanceChapter");

    if (typeof name !== "string" || typeof summary !== "string" || !summary.trim() || !name.trim() ) {
        throw new BadRequestError("Please include a valid name, summary, and firstAppearanceChapter");
    }

    if (name.trim().length > 300) {
        throw new BadRequestError("name must be 300 characters or less");
    }

    if (summary.trim().length > 350) {
        throw new BadRequestError("summaries must be 350 characters or less");
    }

    return { name: name.trim(), firstAppearanceChapter: validChapter, summary: summary.trim() }; // TODO: Add all the character details in here
}

export async function handlerAddNewCharacter(req: Request, res: Response) {
    const param = parseIdParam(req.params);
    if (!param.ok) {
        throw new BadRequestError(param.error);
    }

    const submission = parseCharacterSubmission(req.body);
    const userId = req.user!.id;

    const series = await getSeries(param.id, userId);
    if (!series) {
        throw new NotFoundError("Series not found");
    }
    if (series.status === "rejected") {
        throw new ConflictError("This series was rejected, so you can't add characters to it");
    }

    const newCharacter = await addCharacter({
        ...submission,
        seriesId: series.id,
        submittedBy: userId,
    });
    res.status(201).json(newCharacter);
}