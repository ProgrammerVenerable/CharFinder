import express from "express";
import type { Express, Request, Response } from "express";
import { handlerGetAllSeries } from "./api/series";
import { handlerGetAllCharacters } from "./api/characters";

const app: Express = express();

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
    res.send("Welcome to charfinder");
});

app.get("/api/series", handlerGetAllSeries);
app.get("/api/characters", handlerGetAllCharacters);

app.listen(3000);