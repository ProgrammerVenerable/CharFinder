import type { Character } from "../data.js";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { findSeriesName, SERIES } from "../data.js";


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
  onSelectCharacter,
}: {
  character: Character;
  characters: Character[];
  onSelectCharacter: (id: string) => void;
}) {
  const relationships = character.relationships ?? [];

  return (
    <ul className="list bg-base-100 rounded-box shadow-sm">
      {relationships.map((r) => {
        // Look up the other character; skip the row if the id doesn't exist.
        const other = characters.find((c) => c.id === r.characterId);
        if (!other) return null;

        return (
          <li
            key={r.characterId}
            className="list-row cursor-pointer hover:bg-base-200"
            onClick={() => onSelectCharacter(other.id)}
          >
            <img
              className="size-12 rounded-full object-cover"
              src={other.imageUrl}
              alt={other.name}
            />
            <div>
              <div className="font-semibold">{other.name}</div>
              <div className="text-xs font-semibold uppercase opacity-60">
                {r.type}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CharacterDetailPage({
  character,
  characters,
  onBack,
  onSelectCharacter,
}: {
  character: Character;
  characters: Character[];
  onBack: () => void;
  onSelectCharacter: (id: string) => void;
}) {
  // Start at the top of the page whenever a different character is shown.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [character.id]);

  const seriesName = findSeriesName(SERIES, character.seriesId);
  const aliases = character.aliases ?? [];
  const organisations = character.organisation ?? [];
  const hasRelationships = (character.relationships?.length ?? 0) > 0;

  return (
    <div className="mx-auto max-w-5xl">
      <button className="btn btn-ghost mb-4" onClick={onBack}>
        ← Back
      </button>

      <div className="card lg:card-side bg-base-100 shadow-sm">
        <figure className="max-h-96 lg:max-h-none lg:w-80 lg:shrink-0">
          <img
            src={character.imageUrl}
            alt={character.name}
            className="h-full w-full object-cover"
          />
        </figure>

        <div className="card-body gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {character.name}
            </h1>
              <p className="text-base-content/60">{seriesName}</p>
          </div>

          <div className="flex flex-wrap gap-2">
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

          <p className="leading-relaxed text-base-content/80">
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
          <h2 className="mb-3 text-lg font-semibold">Relationships</h2>
          <RelationshipList
            character={character}
            characters={characters}
            onSelectCharacter={onSelectCharacter}
          />
        </section>
      )}
    </div>
  );
}
