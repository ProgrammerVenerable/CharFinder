import express from "express";
import type { Express, Request, Response, NextFunction } from "express";
import { handlerGetAllSeries, handlerGetSeries } from "./api/series.js";
import {
    handlerGetAllCharacters,
    handlerGetCharacter,
    handlerGetCharactersForSeries,
} from "./api/characters.js";
import { errorHandler, handlerApiNotFound } from "./api/errors.js";
import postgres from "postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import { config } from "./config.js";
import { handlerCreateUser } from "./api/users.js";

const migrationClient = postgres(config.db.dbURL, { max: 1 });
try {
    await migrate(drizzle(migrationClient), config.db.migrationConfig);
} finally {
    await migrationClient.end();
}

const app: Express = express();
const port = config.api.port;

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

// These must stay after all the routes.
app.use("/api", handlerApiNotFound);
app.use(errorHandler);

app.listen(port, () => {
    console.log(`App listening on port ${port}`);
});
