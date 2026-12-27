import type { Request } from "express";

type ListQuery =
    | { ok: true; page: number; search: string }
    | { ok: false; error: string };

type IdProcessing = { ok: true; id: number } | { ok: false; error: string };

// Reads and checks ?page= and ?search=, which every list endpoint accepts.
export function parseListQuery(query: Request["query"]): ListQuery {
    const page = Number(query.page ?? 1);
    if (!Number.isInteger(page) || page <= 0 || page > 100_000) {
        return { ok: false, error: "Page must be a positive number" };
    }

    // ?search=a&search=b gives an array, so check that it's a string.
    const search = query.search ?? "";
    if (typeof search !== "string" || search.length > 100) {
        return {
            ok: false,
            error: "Search must be text of up to 100 characters",
        };
    }

    return { ok: true, page, search: search.trim() };
}

export function parseIdParam(param: Request["params"]): IdProcessing {
    const id = param.id;

    if (typeof id !== "string" || id.trim() === "") {
        return { ok: false, error: "Id must be a positive number" };
    }

    const parsedId = Number(id);

    if (
        !Number.isInteger(parsedId) ||
        parsedId <= 0 ||
        parsedId > 2_147_483_647
    ) {
        return { ok: false, error: "Id must be a positive number" };
    }

    return { ok: true, id: parsedId };
}
