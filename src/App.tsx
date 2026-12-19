import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { CHARACTERS, findSeriesName, SERIES } from "./data.js";
import type { Character, Series } from "./data.js";

type SearchBarProps = {
  value: string;
  onSearchChange: (searchText: string) => void;
};

function SearchBar({ value, onSearchChange }: SearchBarProps) {
  return (
    <label className="input w-full">
      <svg
        className="h-[1em] opacity-50"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <g
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.5"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.3-4.3"></path>
        </g>
      </svg>
      <input
        type="search"
        required
        placeholder="Search"
        value={value}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </label>
  );
}

type SearchCardProps = {
  value: string;
  onSearchChange: (searchText: string) => void;
  target?: string;
};

function SearchCard({
  value,
  onSearchChange,
  target = "series or character",
}: SearchCardProps) {
  return (
    <div className="card bg-base-100 w-full shadow-sm">
      <div className="card-body">
        <h2 className="card-title">Search {target}</h2>
        <SearchBar value={value} onSearchChange={onSearchChange} />
      </div>
    </div>
  );
}

function SeriesCard({
  s,
  onSelect,
}: {
  s: Series;
  onSelect: (id: string) => void;
}) {
  return (
    <div
      className="card bg-base-100 shadow-sm cursor-pointer "
      onClick={() => onSelect(s.id)}
    >
      <figure>
        <img src={s.coverImageUrl} alt={s.title} />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{s.title}</h2>
      </div>
    </div>
  );
}

function SeriesList({
  series,
  searchText,
  onSelectSeries,
}: {
  series: Series[];
  searchText: string;
  onSelectSeries: (id: string) => void;
}) {
  const text = searchText.toLowerCase().trim();
  const matches = text
    ? series.filter(
        (s) =>
          s.title.toLowerCase().includes(text) ||
          s.alternativeTitles.some((t) => t.toLowerCase().includes(text)),
      )
    : series;

  return (
    <section>
      <h2 className="text-lg font-semibold">Series</h2>

      {matches.length > 0 ? (
        <div className="gap-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6">
          {matches.map((s) => (
            <SeriesCard s={s} key={s.id} onSelect={onSelectSeries} />
          ))}
        </div>
      ) : (
        <p className="mt-3 mb-3 text-gray-500">No series matched.</p>
      )}
    </section>
  );
}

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

function CharacterList({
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

// One small "label + value" block used in the details grid.
function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
        {label}
      </dt>
      <dd className="mt-2">{children}</dd>
    </div>
  );
}

function RelationshipList({
  character,
  characters,
  onSelectCharacter,
}: {
  character: Character;
  characters: Character[];
  onSelectCharacter: (id: string) => void;
}) {
  const relationships = character.relationships ?? [];

  return (
    <ul className="list bg-base-100 rounded-box shadow-sm">
      {relationships.map((r) => {
        // Look up the other character; skip the row if the id doesn't exist.
        const other = characters.find((c) => c.id === r.characterId);
        if (!other) return null;

        return (
          <li
            key={r.characterId}
            className="list-row cursor-pointer hover:bg-base-200"
            onClick={() => onSelectCharacter(other.id)}
          >
            <img
              className="size-12 rounded-full object-cover"
              src={other.imageUrl}
              alt={other.name}
            />
            <div>
              <div className="font-semibold">{other.name}</div>
              <div className="text-xs font-semibold uppercase opacity-60">
                {r.type}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function CharacterDetailPage({
  character,
  characters,
  onBack,
  onSelectCharacter,
}: {
  character: Character;
  characters: Character[];
  onBack: () => void;
  onSelectCharacter: (id: string) => void;
}) {
  // Start at the top of the page whenever a different character is shown.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [character.id]);

  const seriesName = findSeriesName(SERIES, character.seriesId);
  const aliases = character.aliases ?? [];
  const organisations = character.organisation ?? [];
  const hasRelationships = (character.relationships?.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-5xl">
      <button className="btn btn-ghost mb-4" onClick={onBack}>
        ← Back
      </button>

      <div className="card lg:card-side bg-base-100 shadow-sm">
        <figure className="max-h-96 lg:max-h-none lg:w-80 lg:shrink-0">
          <img
            src={character.imageUrl}
            alt={character.name}
            className="h-full w-full object-cover"
          />
        </figure>

        <div className="card-body gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {character.name}
            </h1>
              <p className="text-base-content/60">{seriesName}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="badge badge-primary capitalize">
              {character.role}
            </span>
            {character.race && (
              <span className="badge badge-secondary badge-outline">
                {character.race}
              </span>
            )}
            <span className="badge badge-accent badge-soft">
              First appears · Ch.{character.firstAppearanceChapter}
            </span>
          </div>

          <p className="leading-relaxed text-base-content/80">
            {character.summary}
          </p>

          {(aliases.length > 0 || organisations.length > 0) && (
            <dl className="grid gap-5 border-t border-base-300 pt-5 sm:grid-cols-2">
              {aliases.length > 0 && (
                <InfoItem label="Also known as">{aliases.join(", ")}</InfoItem>
              )}
              {organisations.length > 0 && (
                <InfoItem label="Organisations">
                  <div className="flex flex-wrap gap-2">
                    {organisations.map((o) => (
                      <span key={o} className="badge badge-outline">
                        {o}
                      </span>
                    ))}
                  </div>
                </InfoItem>
              )}
            </dl>
          )}
        </div>
      </div>

      {hasRelationships && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Relationships</h2>
          <RelationshipList
            character={character}
            characters={characters}
            onSelectCharacter={onSelectCharacter}
          />
        </section>
      )}
    </div>
  );
}

function SeriesSpecificPage({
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

function HomePage({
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

export default function App() {
  const [seriesId, setSeriesId] = useState<string | null>(null);
  const [homeSearchText, setHomeSearchText] = useState("");
  const [characterId, setCharacterId] = useState<string | null>(null);
  const [seriesSearchText, setSeriesSearchText] = useState("");
 
  // Leaving a series clears its search, so the next series starts empty.
  function leaveSeries() {
    setSeriesId(null);
    setSeriesSearchText("");
  }

  let page;
  if (characterId !== null) {
    const character = CHARACTERS.find((c) => c.id === characterId);
    if (!character) {
      throw new Error("No such character id");
    }

    page = (
      <CharacterDetailPage
        character={character}
        characters={CHARACTERS}
        onBack={() => setCharacterId(null)}
        onSelectCharacter={setCharacterId}
      />
    );
  } else if (seriesId === null) {
    page = (
      <HomePage
        series={SERIES}
        characters={CHARACTERS}
        onSelectSeries={setSeriesId}
        searchText={homeSearchText}
        setSearchText={setHomeSearchText}
        onSelectCharacter={setCharacterId}
      />
    );
  } else {
    const series = SERIES.find((s) => s.id === seriesId);
    if (!series) {
      throw new Error("No such series id");
    }
    page = (
      <SeriesSpecificPage
        series={series}
        characters={CHARACTERS}
        onBack={leaveSeries}
        searchText={ seriesSearchText }
        setSearchText={ setSeriesSearchText }
        onSelectCharacter={ setCharacterId }
      />
    );
  }

  return <div className="p-8">{page}</div>;
}
