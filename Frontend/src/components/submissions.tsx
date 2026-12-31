import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { ErrorPage } from "../pages/error.js";
import { useApi } from "../utils/api.js";
import type { Characters, DataResult, Series } from "../utils/types.js";
import { CharacterCard } from "./characters.js";
import { Pagination } from "./pagination.js";
import { SeriesCard } from "./series.js";
import { LoadingCards, SearchResults } from "./status.js";

// One page of submissions. T is Series or Characters.
function SubmissionList<T>({
  url,
  emptyMessage,
  renderCard,
}: {
  url: string;
  emptyMessage: string;
  renderCard: (item: T) => ReactNode;
}) {
  const [searchParams] = useSearchParams();
  const page = searchParams.get("page") ?? "1";
  const { data, error, loading } = useApi<DataResult<T>>(
    `${url}?page=${encodeURIComponent(page)}`,
    { keepPrevious: true },
  );

  if (error) return <ErrorPage error={error} />;
  if (!data) return <LoadingCards />;
  if (data.total === 0) {
    return <p className="text-base-content/60">{emptyMessage}</p>;
  }

  return (
    <SearchResults updating={loading}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
        {data.items.map(renderCard)}
      </div>
      <Pagination
        page={Number(page)}
        pageSize={data.pageSize}
        total={data.total}
      />
    </SearchResults>
  );
}

function Tab({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: string;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={`btn btn-sm ${active ? "btn-primary" : "border-base-300 bg-base-100 hover:bg-base-300"}`}
    >
      {children}
    </Link>
  );
}

// Everything the logged-in user has added, with its status.
// The open tab is in the URL (?tab=characters), so refresh and Back keep it.
export function Submissions() {
  const [searchParams] = useSearchParams();
  const showCharacters = searchParams.get("tab") === "characters";

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-semibold">My submissions</h2>
      <nav aria-label="Submissions" className="my-4 flex gap-2">
        <Tab to="/account" active={!showCharacters}>
          Series
        </Tab>
        <Tab to="/account?tab=characters" active={showCharacters}>
          Characters
        </Tab>
      </nav>
      {/* The keys give each tab its own data, so cards never mix. */}
      {showCharacters ? (
        <SubmissionList<Characters>
          key="characters"
          url="/api/auth/me/characters"
          emptyMessage="You haven't added any characters yet."
          renderCard={(c) => (
            <CharacterCard
              key={c.id}
              c={c}
              seriesName={c.seriesTitle}
              showApproved
            />
          )}
        />
      ) : (
        <SubmissionList<Series>
          key="series"
          url="/api/auth/me/series"
          emptyMessage="You haven't added any series yet."
          renderCard={(s) => <SeriesCard key={s.id} s={s} showApproved />}
        />
      )}
    </section>
  );
}
