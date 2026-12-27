import { Link, useSearchParams } from "react-router";
import { useApi } from "../api";
import { type Series, type DataResult } from "../types";
import { ErrorPage } from "./error";
import { SearchCard } from "../components/search_card";
import { SeriesList } from "../components/series";
import { LoadingCards, SearchResults } from "../components/status";
import { useDebouncedValue } from "../use_debounced_value";

export function SeriesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchText = searchParams.get("q") ?? "";

    // Write the search text to the URL
  function handleSearchChange(text: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (text) {
          next.set("q", text);
        } else {
          next.delete("q"); // keep the URL clean when the box is empty
        }
        return next;
      },
      { replace: true }, // don't add a history entry per keystroke
    );
  }

  // The box shows searchText straight away; requests wait for a pause in typing.
  const searchedText = useDebouncedValue(searchText.trim());
  const { data: series, error, loading } = useApi<DataResult<Series>>(
    `/api/series?search=${encodeURIComponent(searchedText)}`,
    { keepPrevious: true },
  );
  // True from the first keystroke until the new list has arrived.
  const updating = searchText.trim() !== searchedText || loading;

  if (error) {
    return <ErrorPage error={error} />
  }

  return (
    <>
        <Link
        to="/"
        className="btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300"
      >
        ← Back
      </Link>
      <SearchCard
        value={searchText}
        onSearchChange={handleSearchChange}
        target={"series"}
      />
      {series ? (
        <SearchResults updating={updating}>
          <SeriesList series={series.items} />
        </SearchResults>
      ) : (
        <LoadingCards />
      )}
    </>
  )
}