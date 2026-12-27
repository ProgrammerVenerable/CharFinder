import { Link } from "react-router";
import { useApi } from "../utils/api";
import { type Series, type DataResult } from "../utils/types";
import { ErrorPage } from "./error";
import { SearchCard } from "../components/search_card";
import { SeriesList } from "../components/series";
import { LoadingCards, SearchResults } from "../components/status";
import { Pagination } from "../components/pagination";
import { useListSearch } from "../utils/use_list_search";

export function SeriesPage() {
  const { searchText, handleSearchChange, page, query, typing } =
    useListSearch();
  const { data: series, error, loading } = useApi<DataResult<Series>>(
    `/api/series${query}`,
    { keepPrevious: true },
  );
  // True from the first keystroke until the new list has arrived.
  const updating = typing || loading;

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
          <Pagination
            page={page}
            pageSize={series.pageSize}
            total={series.total}
          />
        </SearchResults>
      ) : (
        <LoadingCards />
      )}
    </>
  )
}