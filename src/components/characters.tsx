import { Link } from "react-router";
import type { Characters,   } from "../data.js";
import { findSeriesName, SERIES } from "../data.js";


function CharacterCard({
  c,
  seriesName,
  showAppearanceChapter = false,
}: {
  c: Characters;
  seriesName?: string;
  showAppearanceChapter?: boolean;
}) {
  return (
    <Link to={`/characters/${c.id}`} className="card bg-base-100 shadow-sm cursor-pointer hover:shadow-md ">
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
    </Link>
  );
}

export function CharacterList({
  characters,
  searchText,
  showSeriesName = true,
  showAppearanceChapter = false,
}: {
  characters: Characters[];
  searchText: string;
  showSeriesName?: boolean;
  showAppearanceChapter?: boolean;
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
            />
          ))}
        </div>
      ) : (
        <p className="mt-3 mb-3 text-gray-500">No characters matched.</p>
      )}
    </>
  );
}