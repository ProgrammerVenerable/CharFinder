import { Request, Response } from "express";
import { getAllSeries } from "../lib/db/queries/series.js";

export async function handlerGetAllSeries(req: Request, res: Response) {
    const series = await getAllSeries();
    
    res.status(200).json(series);
}