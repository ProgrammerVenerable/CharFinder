import { useState } from "react";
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

function SeriesCard({ s }: { s: Series }) {
  return (
    <div className="card bg-base-100 shadow-sm">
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
}: {
  series: Series[];
  searchText: string;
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
            <SeriesCard s={s} key={s.id} />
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
  showAppearanceChapter = false
}: {
  c: Character;
  seriesName?: string;
  showAppearanceChapter?: boolean
}) {
  return (
    <div className="card bg-base-100 shadow-sm ">
      <figure className=" relative ">
        <img src={c.imageUrl} alt={c.name} />
      </figure>
      <div className=" card-body ">
        <h2 className="card-title">{c.name}</h2>
        {seriesName !== undefined && <p>{ seriesName }</p>}
        {showAppearanceChapter && <div className=" absolute badge badge-soft badge-accent top-2 right-5 ">Ch.{c.firstAppearanceChapter}</div>}
      </div>
    </div>
  );
}

function CharacterList({
  characters,
  searchText,
  showSeriesName = true,
  showAppearanceChapter = false,
}: {
  characters: Character[];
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

function SeriesSpecificPage({
  characters,
  series,
}: {
  characters: Character[];
  series: Series;
}) {
  const [searchText, setSearchText] = useState("");
  const seriesCharacters = characters.filter((c) => c.seriesId === series.id);
  return (
    <>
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
      />
    </>
  );
}

function HomePage({
  series,
  characters,
}: {
  series: Series[];
  characters: Character[];
}) {
  const [searchText, setSearchText] = useState("");
  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <SeriesList series={series} searchText={searchText} />
      {searchText.trim().length > 0 && (
        <CharacterList characters={characters} searchText={searchText} />
      )}
    </>
  );
}

export default function App() {
  return (
    <div className="p-8">
      <SeriesSpecificPage series={SERIES[1]} characters={CHARACTERS} />
    </div>
  );
}
