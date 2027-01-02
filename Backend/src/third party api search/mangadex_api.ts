import { Request, Response } from "express";
import { parseListQuery } from "../api/validate.js";


// Keys are language codes, e.g. { en: "...", "ja-ro": "..." }
type LocalizedString = Partial<Record<string, string>>;

type Relationship = {
  id: string;
  type: string;
};

type CoverArt = Relationship & {
  type: "cover_art";
  attributes?: { fileName: string };
};

type Manga = {
  id: string;
  attributes: {
    title: LocalizedString;
    altTitles: LocalizedString[];
  };
  relationships: Relationship[];
};

type MangaDexError = {
    id: string;
    status: number;
    title: string;
    detail: string | null;
    context: string | null;
};

type MangaListSuccess = {
    result: "ok";
    response: "collection";
    data: Manga[];
    limit: number;
    offset: number;
    total: number;
};

type MangaListFailure = {
    result: "error";
    errors: MangaDexError[];
};

type MangaListResponse = MangaListSuccess | MangaListFailure;



const isCoverArt = (r: Relationship): r is CoverArt => r.type === "cover_art";
const HEADERS = { "User-Agent": "CharFinder/0.1" };

function getTitle({ attributes: { title, altTitles } }: Manga): string {
  return title.en
    ?? altTitles.find((t) => t.en)?.en
    ?? Object.values(title)[0]
    ?? "Untitled";
}

function getCoverUrl(manga: Manga): string | null {
  const fileName = manga.relationships.find(isCoverArt)?.attributes?.fileName;

  // points at your own proxy route; .256.jpg asks MangaDex for the 256px thumbnail
  return fileName ? `/api/mangadex/covers/${manga.id}/${fileName}.256.jpg` : null;
}

// Tries a second time if the connection fails or times out. Each try gets 6
// seconds, including downloading the body, so a download that stalls halfway is
// retried too. HTTP errors such as 404 are returned as normal, not retried.
async function fetchWithRetry(url: string | URL) {
  const attempt = async () => {
    const response = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(6_000),
    });
    const body = Buffer.from(await response.arrayBuffer());

    return { response, body };
  };

  try {
    return await attempt();
  } catch (error) {
    console.warn("MangaDex request failed, retrying once:", error);
    return attempt();
  }
}

export async function handlerSearchSeries(req: Request, res: Response) {
  const query = parseListQuery(req.query);

  if (!query.ok) {
    return res.status(400).json({ error: query.error });
  }

  if (!query.search) {
    return res.status(200).json({ results: [] });
  }

  const url = new URL("https://api.mangadex.org/manga");
  url.searchParams.set("title", query.search);
  url.searchParams.set("limit", "10");
  url.searchParams.append("includes[]", "cover_art");
  url.searchParams.set("order[relevance]", "desc");

  try {
    const { response, body: rawBody } = await fetchWithRetry(url);

    if (response.status === 429) {
      const retryAfter = response.headers.get("Retry-After");
      if (retryAfter) res.setHeader("Retry-After", retryAfter);

      return res.status(429).json({
        error: "MangaDex rate limit reached. Try again shortly.",
      });
    }

    if (!response.ok) {
      console.error(`MangaDex returned HTTP ${response.status}`, rawBody.toString());

      return res.status(502).json({
        error: "MangaDex search is currently unavailable.",
      });
    }

    const body: MangaListResponse = JSON.parse(rawBody.toString());

    if (body.result === "error") {
      console.error("MangaDex search failed:", body.errors);

      return res.status(502).json({
        error: "MangaDex search is currently unavailable.",
      });
    }

    return res.status(200).json({
      results: body.data.map((manga) => ({
        provider: "mangadex",
        externalId: manga.id,
        title: getTitle(manga),
        alternativeTitles: manga.attributes.altTitles,
        coverUrl: getCoverUrl(manga),
      })),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return res.status(504).json({ error: "MangaDex search timed out." });
    }

    console.error("MangaDex request failed:", error);
    return res.status(502).json({ error: "Could not connect to MangaDex." });
  }
}

const UUID = /^[0-9a-f-]{36}$/i;
const COVER_FILE = /^[0-9a-f-]{36}\.(jpe?g|png|gif)\.256\.jpg$/i;

export async function handlerCover(req: Request, res: Response) {
  const mangaId = String(req.params.mangaId);
  const fileName = String(req.params.fileName);

  // stops the route being used to fetch arbitrary paths
  if (!UUID.test(mangaId) || !COVER_FILE.test(fileName)) {
    return res.status(400).json({ error: "Invalid cover URL." });
  }

  try {
    const { response, body } = await fetchWithRetry(
      `https://uploads.mangadex.org/covers/${mangaId}/${fileName}`,
    );

    if (!response.ok) return res.status(response.status).end();

    res.setHeader("Content-Type", response.headers.get("Content-Type") ?? "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(body);
  } catch (error) {
    console.error("Cover request failed:", error);
    return res.status(502).end();
  }
}