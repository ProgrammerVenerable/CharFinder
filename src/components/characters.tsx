import type { Character,   } from "../data.js";
import { findSeriesName, SERIES } from "../data.js";


function CharacterCard({
  c,
  seriesName,
  showAppearanceChapter = false,
  onSelect,
}: {
  c: Character;
  seriesName?: string;
  showAppearanceChapter?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="card bg-base-100 shadow-sm cursor-pointer hover:shadow-md " onClick={() => onSelect(c.id)}>
      <figure>
        <img src={c.imageUrl} alt={c.name} />
      </figure>
      <div className=" card-body ">
        <h2 className="card-title">{c.name}</h2>
        {seriesName !== undefined && <p>{seriesName}</p>}
        {showAppearanceChapter && (
          <div className=" absolute badge badge-soft badge-accent top-2 right-5 ">
            Ch.{c.firstAppearanceChapter}
          </div>
        )}
      </div>
    </div>
  );
}

export function CharacterList({
  characters,
  searchText,
  showSeriesName = true,
  showAppearanceChapter = false,
  onSelectCharacter,
}: {
  characters: Character[];
  searchText: string;
  showSeriesName?: boolean;
  showAppearanceChapter?: boolean;
  onSelectCharacter: (id: string) => void;
}) {
  const text = searchText.toLowerCase().trim();
  const matches = text
    ? characters.filter(
        (c) =>
          c.name.toLowerCase().includes(text) ||
          c.aliases?.some((n) => n.toLowerCase().includes(text)),
      )
    : characters;

  return (
    <>
      <h2 className=" text-lg font-semibold ">Characters</h2>
      {matches.length > 0 ? (
        <div className=" gap-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6">
          {matches.map((c) => (
            <CharacterCard
              c={c}
              seriesName={
                showSeriesName ? findSeriesName(SERIES, c.seriesId) : undefined
              }
              key={c.id}
              showAppearanceChapter={showAppearanceChapter}
              onSelect={onSelectCharacter}
            />
          ))}
        </div>
      ) : (
        <p className="mt-3 mb-3 text-gray-500">No characters matched.</p>
      )}
    </>
  );
}