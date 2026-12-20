import { Link } from "react-router";
import type { Series } from "../data.js";


function SeriesCard({
  s,
}: {
  s: Series;
}) {
  return (
    <Link
      className="card bg-base-100 shadow-sm cursor-pointer "
      to={`/series/${s.id}`}
    >
      <figure>
        <img src={s.coverImageUrl} alt={s.title} />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{s.title}</h2>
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
      <h2 className="text-lg font-semibold">Series</h2>

      {matches.length > 0 ? (
        <div className="gap-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6">
          {matches.map((s) => (
            <SeriesCard s={s} key={s.id} />
          ))}
        </div>
      ) : (
        <p className="mt-3 mb-3 text-gray-500">No series matched.</p>
      )}
    </section>
  );
}
