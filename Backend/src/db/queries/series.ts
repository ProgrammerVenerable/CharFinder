import { eq, asc, ilike, or, sql, and } from "drizzle-orm";
import { db } from "../index.js";
import { startsWithFirst, toSearchPattern } from "../search.js";
import { series } from "../schema.js";

export type NewSeries = typeof series.$inferInsert;

export async function getAllSeries(
    page: number,
    pageSize: number,
    search: string,
) {
    const pattern = toSearchPattern(search);

    const where = and(
        eq(series.status, "approved"),
        search
            ? or(
                  ilike(series.title, pattern),
                  sql`array_to_string(${series.alternativeTitles}, ' | ') ILIKE ${pattern}`,
              )
            : undefined, // Drizzle ignores undefined conditions
    );

    const [items, total] = await Promise.all([
        db
            .select()
            .from(series)
            .where(where)
            .orderBy(
                startsWithFirst(series.title, search),
                asc(series.title),
                asc(series.id),
            )
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db.$count(series, where),
    ]);

    return { items, page, pageSize, total };
}

export async function getSeries(id: number, userId?: number) {
    const visible = userId
    ? or(
          eq(series.status, "approved"),
          eq(series.status, "pending"),
          eq(series.submittedBy, userId), // your own rejected ones
      )
    : eq(series.status, "approved");
    
    const [foundSeries] = await db
        .select()
        .from(series)
        .where(and(eq(series.id, id), visible));

    return foundSeries;
}

export async function getSeriesOfUser(
    userId: number,
    page: number,
    pageSize: number,
    search: string,
) {
    const pattern = toSearchPattern(search);

    const where = and(
        eq(series.submittedBy, userId),
        search
            ? or(
                  ilike(series.title, pattern),
                  sql`array_to_string(${series.alternativeTitles}, ' | ') ILIKE ${pattern}`,
              )
            : undefined,
    );

    const [items, total] = await Promise.all([
        db
            .select()
            .from(series)
            .where(where)
            .orderBy(
                startsWithFirst(series.title, search),
                asc(series.title),
                asc(series.id),
            )
            .limit(pageSize)
            .offset((page - 1) * pageSize),
        db.$count(series, where),
    ]);

    return { items, page, pageSize, total };
}

export async function addSeries(seriesSubmission: NewSeries) {
    const [newSeries] = await db
        .insert(series)
        .values(seriesSubmission)
        .returning();

    return newSeries;
}
