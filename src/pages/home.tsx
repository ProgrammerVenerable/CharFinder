import type { Character, Series } from "../data.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";


export function HomePage({
  series,
  characters,
  onSelectSeries,
  searchText,
  setSearchText,
  onSelectCharacter,
}: {
  series: Series[];
  characters: Character[];
  onSelectSeries: (id: string) => void;
  searchText: string;
  setSearchText: (text: string) => void;
  onSelectCharacter: (id: string) => void;
}) {
  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <SeriesList
        series={series}
        searchText={searchText}
        onSelectSeries={onSelectSeries}
      />
      {searchText.trim().length > 0 && (
        <CharacterList
          characters={characters}
          searchText={searchText}
          onSelectCharacter={onSelectCharacter}
        />
      )}
    </>
  );
}