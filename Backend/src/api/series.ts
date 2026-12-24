import { Request, Response } from "express";
import { getAllSeries, getSeries } from "../db/queries/series.js";

export async function handlerGetAllSeries(req: Request, res: Response) {
    const series = await getAllSeries();
    
    res.status(200).json(series);
}

export async function handlerGetSeries(req: Request, res: Response) {
    const { seriesId } = req.params;

    if (typeof seriesId !== 'string' || seriesId.trim() === '') {
        return res.status(400).json({ error: "Series id must be a positive number" });
    }

    const parsedId = Number(seriesId);

    if (!Number.isInteger(parsedId) || parsedId <= 0 || parsedId > 2_147_483_647) {
        return res.status(400).json({ error: "Series id must be a positive number" });
    }
    const series = await getSeries(parsedId);

    if (!series) {
        return res.status(404).json({ error: "Series not found" });
    }

    res.status(200).json(series);
}