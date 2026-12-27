import { useSearchParams } from "react-router";
import { useDebouncedValue } from "./use_debounced_value.js";

// Search text and page number for a list page, both kept in the URL
// (?q=...&page=...) so refresh, Back and shared links all work.
export function useListSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchText = searchParams.get("q") ?? "";
  // Not checked here: the backend rejects a bad page with a clear message.
  const page = searchParams.get("page") ?? "1";

  function handleSearchChange(text: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (text) {
          next.set("q", text);
        } else {
          next.delete("q"); // keep the URL clean when the box is empty
        }
        next.delete("page"); // a new search starts from page 1
        return next;
      },
      { replace: true }, // don't add a history entry per keystroke
    );
  }

  const text = searchText.trim();
  const currentQuery = `?search=${encodeURIComponent(text)}&page=${encodeURIComponent(page)}`;
  const debouncedQuery = useDebouncedValue(currentQuery);
  const typing = text !== useDebouncedValue(text);

  return {
    searchText,
    handleSearchChange,
    page: Number(page),
    // Typing waits for a pause; clicking a page button loads straight away.
    query: typing ? debouncedQuery : currentQuery,
    typing,
  };
}
