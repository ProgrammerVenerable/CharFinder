import { db } from "../index";
import { series } from "../schema";

export async function getAllSeries() {
    const results = await db.select().from(series);

    return results;
}