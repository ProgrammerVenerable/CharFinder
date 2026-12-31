import { Request, Response } from "express";
import { getAllSeries, getSeries, getSeriesOfUser } from "../db/queries/series.js";
import { parseListQuery, parseIdParam } from "./validate.js";

export async function handlerGetAllSeries(req: Request, res: Response) {
    const query = parseListQuery(req.query);
    if (!query.ok) {
        return res.status(400).json({ error: query.error });
    }

    const series = await getAllSeries(query.page, 20, query.search);
    
    res.status(200).json(series);
}

export async function handlerGetSeries(req: Request, res: Response) {
    const param = parseIdParam(req.params);
    
    if (!param.ok) {
        return res.status(400).json({ error: param.error })
    }
    
    const parsedId = param.id
    const series = await getSeries(parsedId);

    if (!series) {
        return res.status(404).json({ error: "Series not found" });
    }

    res.status(200).json(series);
}

export async function handlerUserSeriesSubmissions(req: Request, res: Response) {
    const query = parseListQuery(req.query);
    if (!query.ok) {
        return res.status(400).json({ error: query.error });
    }

    const user = req.user!;

    const series = await getSeriesOfUser(user.id, query.page, 20, query.search);

    res.status(200).json(series);
}