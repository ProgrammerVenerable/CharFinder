import type { Characters } from "../data.js";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { findCharacter, findSeriesName, SERIES } from "../data.js";
import { Link, useNavigate, useParams } from "react-router";
import NotFoundPage from "./not_found.js";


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
  character,
  characters,
}: {
  character: Characters;
  characters: Characters[];
}) {
  const relationships = character.relationships ?? [];

  return (
    <ul className="list overflow-hidden rounded-box bg-base-100">
      {relationships.map((r) => {
        // Look up the other character; skip the row if the id doesn't exist.
        const other = characters.find((c) => c.id === r.characterId);
        if (!other) return null;

        return (
            <li
            key={r.characterId}
            className="list-row block p-0 transition-colors hover:bg-base-300"
            >
              <Link
                to={`/characters/${other.id}`}
                className="flex items-center gap-4 p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-secondary"
              >
              <img
                className="size-14 shrink-0 rounded-full object-cover"
                src={other.imageUrl}
                alt={other.name}
              />
              <div>
                <div className="font-semibold">{other.name}</div>
                <div className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                  {r.type}
                </div>
              </div>
              </Link>
            </li>
        );
      })}
    </ul>
  );
}

export function CharacterDetailPage({
  characters,
}: {
  characters: Characters[];
}) {
  const navigate = useNavigate();
  const { characterId } = useParams();

  // Hooks first, before any early return.
  // Start at the top of the page whenever a different character is shown.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [characterId]);

  if (!characterId) {
    return (<NotFoundPage message="We couldn't find that character"/>);
  }
  const character = findCharacter(characters, characterId)
  if (!character) {
    return (<NotFoundPage message="We couldn't find that character"/>);
  }

  const seriesName = findSeriesName(SERIES, character.seriesId);
  const aliases = character.aliases ?? [];
  const organisations = character.organisation ?? [];
  const hasRelationships = (character.relationships?.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-5xl back-button">
      <button className="btn btn-sm mb-4 border-base-300 bg-base-100 hover:bg-base-300" onClick={() => navigate(-1)} >
        ← Back
      </button>

      <div className="card overflow-hidden bg-base-100 bg-linear-to-br from-primary/5 to-primary/20 md:card-side character-image">
        <figure className="max-h-96 md:aspect-2/3 md:max-h-none md:w-72 md:shrink-0 lg:w-80">
          <img
            src={character.imageUrl}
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
            <span className="badge badge-primary capitalize">
              {character.role}
            </span>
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

      {hasRelationships && (
        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-semibold">Relationships</h2>
          <RelationshipList
            character={character}
            characters={characters}
          />
        </section>
      )}
    </div>
  );
}
