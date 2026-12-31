import { Link } from "react-router";
import type { Characters } from "../utils/types.js";
import { StatusBadge } from "./status_badge.js";


export function CharacterCard({
  c,
  seriesName,
  showAppearanceChapter = false,
  showApproved = false,
}: {
  c: Characters;
  seriesName?: string;
  showAppearanceChapter?: boolean;
  showApproved?: boolean;
}) {
  return (
    <Link to={`/characters/${c.id}`} className="group card overflow-hidden bg-base-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
      <figure className="overflow-hidden">
        <img
          src={c.imageUrl  ?? "https://placehold.co/200x300"}
          alt={c.name}
          className="aspect-3/4 w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
      </figure>
      <StatusBadge
        status={c.status}
        showApproved={showApproved}
        className="absolute top-2 left-2"
      />
      <div className="card-body gap-1 p-3">
        <h2 className="text-sm font-semibold leading-snug transition-colors group-hover:text-secondary">{c.name}</h2>
        {seriesName !== undefined && (
          <p className="text-xs text-base-content/60">{seriesName}</p>
        )}
        {showAppearanceChapter && (
          <div className="badge badge-sm absolute top-2 right-2 border-0 bg-base-200/90 font-semibold text-base-content">
            Ch.{c.firstAppearanceChapter}
          </div>
        )}
      </div>
    </Link>
  );
}

export function CharacterList({
  characters,
  showSeriesName = true,
  showAppearanceChapter = false,
}: {
  characters: Characters[];
  showSeriesName?: boolean;
  showAppearanceChapter?: boolean;
}) {
  return (
    <section>
      <h2 className="text-2xl font-semibold">Characters</h2>
      {characters.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {characters.map((c) => (
            <CharacterCard
              c={c}
              seriesName={
                showSeriesName ? c.seriesTitle : undefined
              }
              key={c.id}
              showAppearanceChapter={showAppearanceChapter}
            />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-base-content/60">No characters matched.</p>
      )}
    </section>
  );
}