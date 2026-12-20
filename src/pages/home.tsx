import type { Characters, Series } from "../data.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";


export function HomePage({
  series,
  characters,
  searchText,
  setSearchText,
}: {
  series: Series[];
  characters: Characters[];
  searchText: string;
  setSearchText: (text: string) => void;
}) {
  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <div className="space-y-10">
        <SeriesList
          series={series}
          searchText={searchText}
        />
        {searchText.trim().length > 0 && (
          <CharacterList
            characters={characters}
            searchText={searchText}
          />
        )}
      </div>
    </>
  );
}