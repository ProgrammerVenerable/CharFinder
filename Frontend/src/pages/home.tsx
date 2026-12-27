import { Link } from "react-router";
import type { Characters, Series, DataResult } from "../utils/types.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";
import { LoadingCards, SearchResults } from "../components/status.js";
import { useApi } from "../utils/api.js";
import { ErrorPage } from "./error.js";
import { useDebouncedValue } from "../utils/use_debounced_value.js";

// How many results of each type to show while searching.
const PREVIEW_COUNT = 5;

// Links to the full search results. Shows nothing if every match is already
// on screen.
function SeeAllLink({
  name,
  searchText,
  shown,
  total,
}: {
  name: "series" | "characters";
  searchText: string;
  shown: number;
  total: number;
}) {
  if (total <= shown) return null;
  return (
    <Link
      to={`/${name}?q=${encodeURIComponent(searchText)}`}
      className="link-hover link mt-4 inline-block text-secondary"
    >
      See all {total} matching {name} →
    </Link>
  );
}

export function HomePage({
  searchText,
  setSearchText,
}: {
  searchText: string;
  setSearchText: (text: string) => void;
}) {
  // The box shows searchText straight away; requests wait for a pause in typing.
  const searchedText = useDebouncedValue(searchText.trim());
  const query = `?search=${encodeURIComponent(searchedText)}`;
  const series = useApi<DataResult<Series>>(`/api/series${query}`, {
    keepPrevious: true,
  });
  const characters = useApi<DataResult<Characters>>(`/api/characters${query}`, {
    keepPrevious: true,
  });

  // True from the first keystroke until both new lists have arrived.
  const updating =
    searchText.trim() !== searchedText || series.loading || characters.loading;
  // Whether the lists on screen came from a search. While updating, they can
  // still be the old ones, so check their url rather than the search box.
  const seriesFromSearch = series.dataUrl !== "/api/series?search=";
  // Only show characters that came from a search, not the full list.
  const showCharacters = characters.dataUrl !== "/api/characters?search=";

  const error = series.error ?? characters.error;
  if (error) return <ErrorPage error={error} />;

  if (!series.data || !characters.data) {
    return (
      <>
        <SearchCard value={searchText} onSearchChange={setSearchText} />
        <LoadingCards />
      </>
    );
  }

  const shownSeries = seriesFromSearch
    ? series.data.items.slice(0, PREVIEW_COUNT)
    : series.data.items;
  const shownCharacters = characters.data.items.slice(0, PREVIEW_COUNT);

  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <SearchResults updating={updating}>
        <div>
          <SeriesList series={shownSeries} />
          {seriesFromSearch && (
            <SeeAllLink
              name="series"
              searchText={searchedText}
              shown={shownSeries.length}
              total={series.data.total}
            />
          )}
        </div>
        {showCharacters && (
          <div>
            <CharacterList characters={shownCharacters} />
            <SeeAllLink
              name="characters"
              searchText={searchedText}
              shown={shownCharacters.length}
              total={characters.data.total}
            />
          </div>
        )}
      </SearchResults>
    </>
  );
}
