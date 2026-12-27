import { Link } from "react-router";
import type { Characters, Series, DataResult } from "../types.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";
import { LoadingCards, SearchResults } from "../components/status.js";
import { useApi } from "../api.js";
import { ErrorPage } from "./error.js";
import { useDebouncedValue } from "../use_debounced_value.js";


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

  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <SearchResults updating={updating}>
        <div>
          <SeriesList series={series.data.items} />
          <Link to="/series" className="link-hover link mt-4 inline-block text-secondary">
            Browse all series →
          </Link>
        </div>
        {showCharacters && (
          <CharacterList
            characters={characters.data.items}
          />
        )}
      </SearchResults>
    </>
  );
}