// Turns search text into an ILIKE pattern that matches it anywhere.
// % and _ are wildcards in ILIKE, so escape them to match them literally.
export function toSearchPattern(search: string) {
    return `%${search.replace(/[\\%_]/g, "\\$&")}%`;
}
