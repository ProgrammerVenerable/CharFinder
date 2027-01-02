import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import { handlerAddNewSeries, handlerGetAllSeries, handlerGetSeries, handlerUserSeriesSubmissions } from "./api/series.js";
import {
    handlerAddNewCharacter,
    handlerGetAllCharacters,
    handlerGetCharacter,
    handlerGetCharactersForSeries,
    handlerUserCharacterSubmissions,
} from "./api/characters.js";
import { errorHandler, handlerApiNotFound } from "./api/errors.js";
import { handlerCreateUser, handlerGetMe, handlerLoginUser, handlerLogoutUser } from "./api/users.js";
import cookieParser from "cookie-parser";
import { optionalAuth, requireAuth } from "./middleware.js";
import { handlerCover, handlerSearchSeries } from "./third party api search/mangadex_api.js";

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
app.use(cookieParser());
app.use(middlewareLogResponses);

app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to charfinder");
});

app.get("/api/series", handlerGetAllSeries);
app.get("/api/characters", handlerGetAllCharacters);
app.get("/api/series/:id", optionalAuth, handlerGetSeries);
app.get("/api/series/:id/characters", optionalAuth, handlerGetCharactersForSeries);
app.get("/api/characters/:id", optionalAuth, handlerGetCharacter);

app.post("/api/series", requireAuth, handlerAddNewSeries);
app.post("/api/series/:id/characters", requireAuth, handlerAddNewCharacter);
app.get("/api/mangadex/covers/:mangaId/:fileName", handlerCover);
app.get("/api/mangadex/series", handlerSearchSeries);

app.post("/api/auth/signup", handlerCreateUser);
app.post("/api/auth/login", handlerLoginUser);
app.post("/api/auth/logout", handlerLogoutUser);
app.get("/api/auth/me", requireAuth, handlerGetMe);
app.get("/api/auth/me/series", requireAuth, handlerUserSeriesSubmissions);
app.get("/api/auth/me/characters", requireAuth, handlerUserCharacterSubmissions);

// These must stay after all the routes.
app.use("/api", handlerApiNotFound);
app.use(errorHandler);
