import type { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "./api/errors.js";
import { getUserFromToken } from "./db/queries/sessions.js";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                username: string;
                email: string;
                createdAt: Date;
            };
        }
    }
}


export async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.session;
    if (!token) {
        throw new UnauthorizedError("Not logged in");
    }

    const user = await getUserFromToken(token);
    if (!user) {
        throw new UnauthorizedError("Session expired or invalid");
    }

    req.user = user;
    next();
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.session;
    if (token) {
        req.user = await getUserFromToken(token); // undefined if expired
    }
    next();
}