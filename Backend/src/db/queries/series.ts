import { eq, asc, ilike, or, sql } from "drizzle-orm";
import { db } from "../index.js";
import { startsWithFirst, toSearchPattern } from "../search.js";
import { series } from "../schema.js";

export async function getAllSeries(page: number, pageSize: number, search: string) {
    const pattern = toSearchPattern(search);

    const where = search
        ? or(
              ilike(series.title, pattern),
              sql`array_to_string(${series.alternativeTitles}, ' | ') ILIKE ${pattern}`,
          )
        : undefined; // no search: match everything

    const [items, total] = await Promise.all([
        db
            .select()
            .from(series)
            .where(where)
            .orderBy(startsWithFirst(series.title, search), asc(series.title), asc(series.id))
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db.$count(series, where),
    ]);

    return { items, page, pageSize, total };
}


export async function getSeries(id: number) {
    const [foundSeries] = await db
        .select()
        .from(series)
        .where(eq(series.id, id));

    return foundSeries;
}
