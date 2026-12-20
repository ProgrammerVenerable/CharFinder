import { useState } from "react";
import { CHARACTERS, SERIES } from "./data.js";
import { CharacterDetailPage } from "./pages/character_details.js";
import { HomePage } from "./pages/home.js";
import { Routes, Route } from "react-router";
import { SeriesSpecificPage } from "./pages/series_specific.js";
import NotFoundPage from "./pages/not_found.js";

export default function App() {
  const [homeSearchText, setHomeSearchText] = useState("");

  return (
    <div className="p-8">
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              series={SERIES}
              characters={CHARACTERS}
              searchText={homeSearchText}
              setSearchText={setHomeSearchText}
            />
          }
        />

        <Route
          path="/series/:seriesId"
          element={
            <SeriesSpecificPage
              characters={CHARACTERS}
            />
          }
        />

        <Route 
          path="/characters/:characterId"
          element={
            <CharacterDetailPage
              characters={CHARACTERS}
            />
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );

}
