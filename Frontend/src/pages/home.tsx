import type { Characters, Series, DataResult } from "../types.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";
import { LoadingCards } from "../components/status.js";
import { useApi } from "../api.js";
import { ErrorPage } from "./error.js";


export function HomePage({
  searchText,
  setSearchText,
}: {
  searchText: string;
  setSearchText: (text: string) => void;
}) {
  const series = useApi<DataResult<Series>>("/api/series");
  const characters = useApi<DataResult<Characters>>("/api/characters");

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
      <div className="space-y-10">
        <SeriesList
          series={series.data.items}
          searchText={searchText}
        />
        {searchText.trim().length > 0 && (
          <CharacterList
            characters={characters.data.items}
            searchText={searchText}
          />
        )}
      </div>
    </>
  );
}