import { Request, Response } from "express";
import { addSeries, getAllSeries, getSeries, getSeriesOfUser } from "../db/queries/series.js";
import { parseListQuery, parseIdParam } from "./validate.js";
import { BadRequestError } from "./errors.js";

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
    const series = await getSeries(parsedId, req.user?.id);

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

function parseSeriesSubmission(body: unknown) {
    if (typeof body !== "object" || body === null) {
        throw new BadRequestError("Request body must be a JSON object");
    }

    const { title } = body as Record<string, unknown>;

    if (typeof title !== "string" || !title.trim()) {
        throw new BadRequestError("Please include a valid title");
    }

    if (title.trim().length > 300) {
        throw new BadRequestError("Title must be 300 characters or less");
    }

    return { title: title.trim() };
}

export async function handlerAddNewSeries(req: Request, res: Response) {
    const user = req.user!;
    const { title } = parseSeriesSubmission(req.body);

    const newSeries = await addSeries({ title, submittedBy: user.id });

    res.status(201).json(newSeries);

}