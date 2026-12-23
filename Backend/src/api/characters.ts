import { Request, Response } from "express";
import { getAllCharacters } from "../lib/db/queries/characters.js";

export async function handlerGetAllCharacters(req: Request, res: Response) {
    const characters = await getAllCharacters();

    res.status(200).json(characters);
}