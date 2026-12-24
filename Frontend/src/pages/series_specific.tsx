import { findSeries, SERIES, type Characters } from "../data.js";
import { SearchCard } from "../components/search_card";
import { CharacterList } from "../components/characters";
import { Link, useParams, useSearchParams } from "react-router";
import NotFoundPage from "./not_found.js";


export function SeriesSpecificPage({
  characters,
}: {
  characters: Characters[];
}) {
  const { seriesId } = useParams();
  const [ searchParams, setSearchParams ] = useSearchParams();

  // Read the search text from the URL (?q=...)
  const searchText = searchParams.get("q") ?? "";

  // Write the search text to the URL
  function handleSearchChange(text: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (text) {
          next.set("q", text);
        } else {
          next.delete("q"); // keep the URL clean when the box is empty
        }
        return next;
      },
      { replace: true } // don't add a history entry per keystroke
    );
  }

  // URL params are always strings. A missing or non-numeric id becomes NaN,
  // which matches nothing, so it falls through to the not-found page.
  const id = Number(seriesId);
  const seriesCharacters = characters.filter((c) => c.seriesId === id);
  const series = findSeries(SERIES, id);

  if (!series) {
    return <NotFoundPage message="We couldn't find that series" />;
  }
  return (
    <>
        <Link to="/" className="btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300">
        ← Back
        </Link>
      <SearchCard
        value={searchText}
        onSearchChange={handleSearchChange}
        target={`character in "${series.title}"`}
      />
      <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">{series.title}</h1>
      <CharacterList
        characters={seriesCharacters}
        searchText={searchText}
        showSeriesName={false}
        showAppearanceChapter={true}
      />
    </>
  );
}
