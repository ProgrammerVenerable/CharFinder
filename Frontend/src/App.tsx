import { useState } from "react";
import { CharacterDetailPage } from "./pages/character_details.js";
import { HomePage } from "./pages/home.js";
import { ErrorBoundary } from "./components/error_boundary.js";
import { NavBar } from "./components/nav_bar.js";
import { Routes, Route, useLocation } from "react-router";
import { SeriesSpecificPage } from "./pages/series_specific.js";
import NotFoundPage from "./pages/not_found.js";
import { SeriesPage } from "./pages/series.js";
import { CharactersPage } from "./pages/characters.js";
import { LoginPage } from "./pages/login.js";
import { SignupPage } from "./pages/signup.js";
import { AccountPage } from "./pages/account.js";
import { RequireLogin } from "./components/require_login.js";

export default function App() {
  const [homeSearchText, setHomeSearchText] = useState("");
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <ErrorBoundary resetKey={pathname}>
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                searchText={homeSearchText}
                setSearchText={setHomeSearchText}
              />
            }
          />
          <Route
            path="/series"
            element={
              <SeriesPage />
            }
          />

          <Route
            path="/characters"
            element={
              <CharactersPage />
            }
          />

          <Route
            path="/series/:seriesId"
            element={
              <SeriesSpecificPage/>
            }
          />

          <Route
            path="/characters/:characterId"
            element={
              <CharacterDetailPage />
            }
          />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/account"
            element={
              <RequireLogin>
                <AccountPage />
              </RequireLogin>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </ErrorBoundary>
      </div>
    </div>
  );

}
