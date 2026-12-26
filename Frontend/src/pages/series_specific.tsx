import { type Series, type Characters, type DataResult } from "../types.js";
import { SearchCard } from "../components/search_card";
import { CharacterList } from "../components/characters";
import { Link, useParams, useSearchParams } from "react-router";
import { useApi } from "../api.js";
import { ErrorPage } from "./error.js";
import { LoadingCards } from "../components/status.js";

export function SeriesSpecificPage() {
  const { seriesId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const seriesData = useApi<Series>(
    `/api/series/${encodeURIComponent(seriesId ?? "")}`,
  );
  const characterData = useApi<DataResult<Characters>>(
    `/api/series/${encodeURIComponent(seriesId ?? "")}/characters`,
  );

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
      { replace: true }, // don't add a history entry per keystroke
    );
  }

  const errorForCharacters = characterData.error;
  const errorForSeries = seriesData.error;
  const { data: series } = seriesData;
  const { data: seriesCharacters } = characterData;

  if (errorForSeries || errorForCharacters) {
    return <ErrorPage error={errorForSeries || errorForCharacters} />;
  }

  return (
    <>
      <Link
        to="/"
        className="btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300"
      >
        ← Back
      </Link>
      <SearchCard
        value={searchText}
        onSearchChange={handleSearchChange}
        target={series ? `character in "${series.title}"` : "character"}
      />
      {series && (
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
          {series.title}
        </h1>
      )}
      {series && seriesCharacters ? (
        <CharacterList
          characters={seriesCharacters.items}
          searchText={searchText}
          showSeriesName={false}
          showAppearanceChapter={true}
        />
      ) : (
        <LoadingCards />
      )}
    </>
  );
}
