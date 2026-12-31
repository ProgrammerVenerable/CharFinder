import { type Series, type Characters, type DataResult } from "../utils/types.js";
import { SearchCard } from "../components/search_card";
import { StatusBadge } from "../components/status_badge.js";
import { CharacterList } from "../components/characters";
import { Link, useParams } from "react-router";
import { useApi } from "../utils/api.js";
import { ErrorPage } from "./error.js";
import { LoadingCards, SearchResults } from "../components/status.js";
import { Pagination } from "../components/pagination.js";
import { useListSearch } from "../utils/use_list_search.js";

export function SeriesSpecificPage() {
  const { seriesId } = useParams();
  const { searchText, handleSearchChange, page, query, typing } =
    useListSearch();
  const seriesData = useApi<Series>(
    `/api/series/${encodeURIComponent(seriesId ?? "")}`,
  );
  const characterData = useApi<DataResult<Characters>>(
    `/api/series/${encodeURIComponent(seriesId ?? "")}/characters${query}`,
    { keepPrevious: true },
  );
  // True from the first keystroke until the new list has arrived.
  const updating = typing || characterData.loading;
  const errorForCharacters = characterData.error;
  const errorForSeries = seriesData.error;
  const { data: series } = seriesData;
  const { data: seriesCharacters } = characterData;

  if (errorForSeries || errorForCharacters) {
    return <ErrorPage error={errorForSeries || errorForCharacters} />;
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
        target={series ? `character in "${series.title}"` : "character"}
      />
      {series && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {series.title}
          </h1>
          <StatusBadge status={series.status} />
        </div>
      )}
      {series && seriesCharacters ? (
        <SearchResults updating={updating}>
          <CharacterList
            characters={seriesCharacters.items}
            showSeriesName={false}
            showAppearanceChapter={true}
          />
          <Pagination
            page={page}
            pageSize={seriesCharacters.pageSize}
            total={seriesCharacters.total}
          />
        </SearchResults>
      ) : (
        <LoadingCards />
      )}
    </>
  );
}
