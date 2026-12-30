import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import { handlerGetAllSeries, handlerGetSeries } from "./api/series.js";
import {
    handlerGetAllCharacters,
    handlerGetCharacter,
    handlerGetCharactersForSeries,
} from "./api/characters.js";
import { errorHandler, handlerApiNotFound } from "./api/errors.js";
import { handlerCreateUser, handlerLoginUser, handlerResetUsers } from "./api/users.js";

// The app without starting it, so the tests can import it.
export const app: Express = express();

const middlewareLogResponses = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    res.on("finish", () => {
        console.log(` ${req.method} ${req.url} - Status: ${res.statusCode}`);
    });
    next();
};

app.use(express.json());
app.use(middlewareLogResponses);

app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to charfinder");
});

app.get("/api/series", handlerGetAllSeries);
app.get("/api/characters", handlerGetAllCharacters);
app.get("/api/series/:id", handlerGetSeries);
app.get("/api/series/:id/characters", handlerGetCharactersForSeries);
app.get("/api/characters/:id", handlerGetCharacter);

app.post("/api/auth/signup", handlerCreateUser);
app.post("/api/auth/login", handlerLoginUser);
app.post("/api/admin/reset", handlerResetUsers);

// These must stay after all the routes.
app.use("/api", handlerApiNotFound);
app.use(errorHandler);
