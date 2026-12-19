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

function SeriesCard({ s, onSelect, }: { s: Series, onSelect: (id: string) => void }) {
  return (
    <div className="card bg-base-100 shadow-sm cursor-pointer " onClick={ () => onSelect(s.id) }>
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
  onSelectSeries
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
            <SeriesCard s={s} key={s.id} onSelect={onSelectSeries}/>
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
      <figure>
        <img src={c.imageUrl} alt={c.name} className=" relative " />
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
  onBack
}: {
  characters: Character[];
  series: Series;
  onBack: () => void
}) {
  const [searchText, setSearchText] = useState("");
  const seriesCharacters = characters.filter((c) => c.seriesId === series.id);
  return (
    <>
      <button className="btn mb-4" onClick={onBack}>← Back</button>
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
  onSelectSeries
}: {
  series: Series[];
  characters: Character[];
  onSelectSeries: (id: string) => void
}) {
  const [searchText, setSearchText] = useState("");
  return (
    <>
      <SearchCard value={searchText} onSearchChange={setSearchText} />
      <SeriesList series={series} searchText={searchText} onSelectSeries={onSelectSeries}/>
      {searchText.trim().length > 0 && (
        <CharacterList characters={characters} searchText={searchText} />
      )}
    </>
  );
}

export default function App() {
  const [seriesId, setSeriesId] = useState<string | null>(null);

  let page;
  if (seriesId === null) {
    page = (
        <HomePage series={SERIES} characters={CHARACTERS} onSelectSeries={setSeriesId} />
    );
  } else {
    const series = SERIES.find((s) => s.id === seriesId);
    if (!series) {
      throw new Error("No such series id");
    }
    page = (
        <SeriesSpecificPage series={series} characters={CHARACTERS} onBack={ () => setSeriesId(null) } />
    );
  }

  return <div className="p-8">{ page }</div>;
}
