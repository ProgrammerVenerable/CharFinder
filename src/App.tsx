import { useState } from "react";
import { CHARACTERS, SERIES } from "./data.js";
import { CharacterDetailPage } from "./pages/character_details.js";
import { HomePage } from "./pages/home.js";
import { SeriesSpecificPage } from "./pages/series_specific.js";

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
