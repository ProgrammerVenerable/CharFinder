import { useState } from "react";
import { CHARACTERS, SERIES } from "./data.js";
import { CharacterDetailPage } from "./pages/character_details.js";
import { HomePage } from "./pages/home.js";
import { NavBar } from "./components/nav_bar.js";
import { Routes, Route } from "react-router";
import { SeriesSpecificPage } from "./pages/series_specific.js";
import NotFoundPage from "./pages/not_found.js";

export default function App() {
  const [homeSearchText, setHomeSearchText] = useState("");

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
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
    </div>
  );

}
