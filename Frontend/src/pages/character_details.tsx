import type { Characters, Relationship } from "../utils/types.js";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useApi } from "../utils/api.js";
import { ErrorPage } from "./error.js";
import { LoadingCards } from "../components/status.js";
import { StatusBadge } from "../components/status_badge.js";


// One small "label + value" block used in the details grid.
function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
        {label}
      </dt>
      <dd className="mt-2">{children}</dd>
    </div>
  );
}

function RelationshipList({
  relationships,
}: {
  relationships: Relationship[];
}) {
  return (
    <ul className="list overflow-hidden rounded-box bg-base-100">
      {relationships.map((r) => (
        // Two characters can have more than one relationship, so the key needs the type too.
        <li
          key={`${r.relatedCharacterId}-${r.type}`}
          className="list-row block p-0 transition-colors hover:bg-base-300"
        >
          <Link
            to={`/characters/${r.relatedCharacterId}`}
            className="flex items-center gap-4 p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-secondary"
          >
            <img
                className="size-14 shrink-0 rounded-full object-cover"
                src={r.relatedImageUrl  ?? "https://placehold.co/200x300"}
                alt={r.relatedName}
              />
            <div>
              <div className="font-semibold">{r.relatedName}</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                {r.type}
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CharacterDetailPage() {
  const navigate = useNavigate();
  const { characterId } = useParams();
  const { data: character, error } = useApi<Characters>(
    `/api/characters/${encodeURIComponent(characterId ?? "")}`,
  );

  // Hooks first, before any early return.
  // Start at the top of the page whenever a different character is shown.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [characterId]);

  if (error) return <ErrorPage error={error} />;

  if (!character) {
    return (
      <div className="mx-auto max-w-5xl">
      <button className="back-button btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300" onClick={() => navigate(-1)} >
        ← Back
      </button>
      <LoadingCards />
      </div>
    )
  }

  const seriesName = character.seriesTitle;
  const aliases = character.aliases ?? [];
  const organisations = character.organisation ?? [];
  const relationships = character.relationships ?? [];

  return (
    <div className="mx-auto max-w-5xl">
      <button className="back-button btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300" onClick={() => navigate(-1)} >
        ← Back
      </button>

      <div className="card overflow-hidden bg-base-100 bg-linear-to-br from-primary/5 to-primary/20 md:card-side character-image">
        <figure className="max-h-96 md:aspect-2/3 md:max-h-none md:w-72 md:shrink-0 lg:w-80">
          <img
            src={character.imageUrl ?? "https://placehold.co/200x300"}
            alt={character.name}
            className="h-full w-full object-cover"
          />
        </figure>

        <div className="card-body gap-5 p-5 sm:p-8 names">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {character.name}
            </h1>
              <Link to={ `/series/${character.seriesId}` } className="mt-1 inline-block text-base text-base-content/60 transition-colors hover:text-secondary">{seriesName}</Link>
          </div>

          <div className="flex flex-wrap gap-2 info-labels ">
            <StatusBadge status={character.status} />
            {character.role && (
              <span className="badge badge-primary capitalize">
                {character.role}
              </span>
            )}
            {character.race && (
              <span className="badge badge-secondary badge-outline">
                {character.race}
              </span>
            )}
            <span className="badge badge-accent badge-soft">
              First appears · Ch.{character.firstAppearanceChapter}
            </span>
          </div>

          <p className="max-w-prose text-base leading-relaxed text-base-content/80 character-summary">
            {character.summary}
          </p>

          {(aliases.length > 0 || organisations.length > 0) && (
            <dl className="grid gap-5 border-t border-base-300 pt-5 sm:grid-cols-2">
              {aliases.length > 0 && (
                <InfoItem label="Also known as">{aliases.join(", ")}</InfoItem>
              )}
              {organisations.length > 0 && (
                <InfoItem label="Organisations">
                  <div className="flex flex-wrap gap-2">
                    {organisations.map((o) => (
                      <span key={o} className="badge badge-outline">
                        {o}
                      </span>
                    ))}
                  </div>
                </InfoItem>
              )}
            </dl>
          )}
        </div>
      </div>

      {relationships.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-semibold">Relationships</h2>
          <RelationshipList relationships={relationships} />
        </section>
      )}
    </div>
  );
}
