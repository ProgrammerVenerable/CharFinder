import { Link } from "react-router";
import type { Series } from "../types.js";


function SeriesCard({
  s,
}: {
  s: Series;
}) {
  return (
    <Link
      className="group card overflow-hidden bg-base-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      to={`/series/${s.id}`}
    >
      <figure className="overflow-hidden">
        <img
          src={s.coverImageUrl  ?? "https://placehold.co/200x300"}
          alt={s.title}
          className="aspect-3/4 w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
        />
      </figure>
      <div className="card-body p-3">
        <h2 className="text-sm font-semibold leading-snug transition-colors group-hover:text-secondary">{s.title}</h2>
      </div>
    </Link>
  );
}

export function SeriesList({
  series,
  searchText,
}: {
  series: Series[];
  searchText: string;
}) {
  const text = searchText.toLowerCase().trim();
  const matches = text
    ? series.filter(
        (s) =>
          s.title.toLowerCase().includes(text) ||
          s.alternativeTitles.some((t) => t.toLowerCase().includes(text)),
      )
    : series;

  return (
    <section>
      <h2 className="text-2xl font-semibold">Series</h2>

      {matches.length > 0 ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {matches.map((s) => (
            <SeriesCard s={s} key={s.id} />
          ))}
        </div>
      ) : (
        <p className="mt-4 text-base-content/60">No series matched.</p>
      )}
    </section>
  );
}
