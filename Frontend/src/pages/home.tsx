import { useEffect, useState } from "react";
import type { Characters, Series } from "../data.js";
import { SeriesList } from "../components/series.js";
import { SearchCard } from "../components/search_card.js";
import { CharacterList } from "../components/characters.js";
import { ErrorCard, LoadingCards } from "../components/status.js";


async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json();
}

export function HomePage({
  searchText,
  setSearchText,
}: {
  searchText: string;
  setSearchText: (text: string) => void;
}) {
  const [series, setSeries] = useState<Series[]>([]);
  const [characters, setCharacters] = useState<Characters[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [seriesData, charactersData] = await Promise.all([
          getJson<Series[]>("/api/series"),
          getJson<Characters[]>("/api/characters"),
        ]);
        setSeries(seriesData);
        setCharacters(charactersData);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []); // [] = run once, when the page opens

  if (loading) {
    return (
      <>
        <SearchCard value={searchText} onSearchChange={setSearchText} />
        <LoadingCards />
      </>
    );
  }
  if (error) return <ErrorCard />;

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