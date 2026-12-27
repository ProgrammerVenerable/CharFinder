import { sql, type Column, type SQL } from "drizzle-orm";

// % and _ are wildcards in ILIKE, so escape them to match them literally.
function escapeLike(search: string) {
    return search.replace(/[\\%_]/g, "\\$&");
}

// Turns search text into an ILIKE pattern that matches it anywhere.
export function toSearchPattern(search: string) {
    return `%${escapeLike(search)}%`;
}

// For orderBy: puts rows whose column starts with the search text first.
// It only changes the order; every match is still returned.
// With no search, every row counts as a match, so the order is unaffected.
export function startsWithFirst(column: Column | SQL, search: string) {
    return sql`CASE WHEN ${column} ILIKE ${`${escapeLike(search)}%`} THEN 0 ELSE 1 END`;
}
