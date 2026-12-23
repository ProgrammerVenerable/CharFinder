import { db } from "../index.js";
import { series } from "../schema.js";

export async function getAllSeries() {
    const results = await db.select().from(series);

    return results;
}