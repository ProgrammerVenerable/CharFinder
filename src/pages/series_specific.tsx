import type { Character, Series } from "../data.js";
import { SearchCard } from "../components/search_card";
import { CharacterList } from "../components/characters";


export function SeriesSpecificPage({
  characters,
  series,
  searchText,
  setSearchText,
  onBack,
  onSelectCharacter,
}: {
  characters: Character[];
  series: Series;
  searchText: string;
  setSearchText: (text: string) => void;
  onBack: () => void;
  onSelectCharacter: (id: string) => void;
}) {
  const seriesCharacters = characters.filter((c) => c.seriesId === series.id);
  return (
    <>
      <button className="btn mb-4" onClick={onBack}>
        ← Back
      </button>
      <SearchCard
        value={searchText}
        onSearchChange={setSearchText}
        target={`character in "${series.title}"`}
      />
      <h1 className="text-3xl font-bold tracking-tight mb-6">{series.title}</h1>
      <CharacterList
        characters={seriesCharacters}
        searchText={searchText}
        showSeriesName={false}
        showAppearanceChapter={true}
        onSelectCharacter={onSelectCharacter}
      />
    </>
  );
}
