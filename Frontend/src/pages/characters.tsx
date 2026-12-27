import { Link } from "react-router";
import { useApi } from "../utils/api";
import { type DataResult, type Characters } from "../utils/types";
import { ErrorPage } from "./error";
import { SearchCard } from "../components/search_card";
import { LoadingCards, SearchResults } from "../components/status";
import { Pagination } from "../components/pagination";
import { useListSearch } from "../utils/use_list_search";
import { CharacterList } from "../components/characters";

export function CharactersPage() {
  const { searchText, handleSearchChange, page, query, typing } =
    useListSearch();
  const { data: characters, error, loading } = useApi<DataResult<Characters>>(
    `/api/characters${query}`,
    { keepPrevious: true },
  );
  // True from the first keystroke until the new list has arrived.
  const updating = typing || loading;

  if (error) {
    return <ErrorPage error={error} />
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
        target={"characters"}
      />
      {characters ? (
        <SearchResults updating={updating}>
          <CharacterList characters={characters.items} />
          <Pagination
            page={page}
            pageSize={characters.pageSize}
            total={characters.total}
          />
        </SearchResults>
      ) : (
        <LoadingCards />
      )}
    </>
  )
}