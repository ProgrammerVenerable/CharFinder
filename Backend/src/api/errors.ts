import type { Request, Response, NextFunction } from "express";


export class HttpError extends Error {
    constructor(readonly status: number, message: string) {
        super(message);
        this.name = new.target.name; // shows "ConflictError" in logs
    }
}

export class BadRequestError extends HttpError {
    constructor(message: string) { super(400, message); }
}
export class UnauthorizedError extends HttpError {
    constructor(message: string) { super(401, message); }
}
export class ForbiddenError extends HttpError {
    constructor(message: string) { super(403, message); }
}
export class NotFoundError extends HttpError {
    constructor(message: string) { super(404, message); }
}
export class ConflictError extends HttpError {
    constructor(message: string) { super(409, message); }
}


// No /api route matched.
export function handlerApiNotFound(req: Request, res: Response) {
    res.status(404).json({ error: "This API route does not exist" });
}

// Express recognises error handlers by their four parameters, so keep `next`.
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction) {
    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof HttpError) {
        console.log(`[${err.status}] ${err.message}`);
        return res.status(err.status).json({ error: err.message });
    }

    // Express marks bad requests (e.g. malformed JSON) with a 4xx status.
    const status = (err as { status?: unknown } | null)?.status;
    if (typeof status === "number" && status >= 400 && status < 500) {
        return res.status(status).json({ error: "The request could not be read" });
    }
    // Log the details here, but don't send them to the browser.
    console.error(err);
    res.status(500).json({ "error": "Something went wrong on our end" });

}
