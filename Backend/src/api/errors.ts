import type { Request, Response, NextFunction } from "express";

// No /api route matched.
export function handlerApiNotFound(req: Request, res: Response) {
    res.status(404).json({ error: "This API route does not exist" });
}

// Express recognises error handlers by their four parameters, so keep `next`.
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
    if (res.headersSent) {
        return next(err);
    }

    // Express marks bad requests (e.g. malformed JSON) with a 4xx status.
    const status = (err as { status?: unknown } | null)?.status;
    if (typeof status === "number" && status >= 400 && status < 500) {
        return res.status(status).json({ error: "The request could not be read" });
    }

    // Log the details here, but don't send them to the browser.
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
}
