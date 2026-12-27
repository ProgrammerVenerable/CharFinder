import { useEffect, useState } from "react";

// The backend answered, but with an error status (4xx or 5xx).
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// The request never got an answer (offline, server unreachable).
export class NetworkError extends Error {
  constructor() {
    super("No response from the server");
    this.name = "NetworkError";
  }
}

// Our backend sends errors as { error: "message" }. Anything else (an HTML
// page from a proxy, an empty body) falls back to a generic message.
async function readErrorMessage(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body?.error === "string") return body.error;
  } catch {
    // The body wasn't JSON.
  }
  return `Request failed with status ${res.status}`;
}

export async function getJson<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new NetworkError();
  }
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  return res.json();
}

type Result<T> = { url: string; data?: T; error?: unknown };

// Fetches url when the component opens, and again whenever url changes.
// With keepPrevious, the old data stays available while the next url loads.
// Only use it for lists: a detail page would show the wrong item for a moment.
export function useApi<T>(url: string, { keepPrevious = false } = {}) {
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let ignore = false; // true once the user has moved on to another url
    getJson<T>(url).then(
      (data) => {
        if (!ignore) setResult({ url, data });
      },
      (error: unknown) => {
        if (!ignore) setResult({ url, error });
      },
    );
    return () => {
      ignore = true;
    };
  }, [url]);

  const loading = result?.url !== url;
  // A result for a previous url doesn't count, unless we were asked to keep it.
  const shown = loading && !keepPrevious ? null : result;
  return {
    data: shown?.data,
    dataUrl: shown?.url, // the url that data came from
    error: loading ? undefined : result.error,
    loading,
  };
}
