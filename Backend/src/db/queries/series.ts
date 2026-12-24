import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { series } from "../schema.js";

export async function getAllSeries() {
    const results = await db.select().from(series);

    return results;
}

export async function getSeries(id: number) {
    const [ foundSeries ] = await db.select().from(series).where(eq(series.id, id));

    return foundSeries;
}