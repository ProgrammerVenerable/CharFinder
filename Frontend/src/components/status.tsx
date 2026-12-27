import type { ReactNode } from "react";

// Grey placeholder cards in the same grid as the real ones,
// so the page doesn't jump when the data arrives.
export function LoadingCards({ count = 5 }: { count?: number }) {
  return (
    <div role="status">
      <span className="sr-only">Loading...</span>
      <div aria-hidden="true">
        <div className="skeleton h-8 w-32 motion-reduce:animate-none" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className="card overflow-hidden bg-base-100">
              <div className="skeleton aspect-3/4 w-full rounded-none motion-reduce:animate-none" />
              <div className="card-body p-3">
                <div className="skeleton h-4 w-3/4 motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Wraps search results and greys them out while newer ones are on the way.
export function SearchResults({
  updating,
  children,
}: {
  updating: boolean;
  children: ReactNode;
}) {
  return (
    <div
      aria-busy={updating}
      className={`space-y-10 transition-opacity duration-200 ${updating ? "opacity-40" : ""}`}
    >
      {children}
    </div>
  );
}

export function ErrorCard({
  code,
  title,
  message,
  action,
}: {
  code?: number;
  title: string;
  message: string;
  action: ReactNode;
}) {
  return (
    <div role="alert" className="mx-auto max-w-xl py-12">
      <div className="card bg-base-100 bg-linear-to-br from-error/5 to-error/15">
        <div className="card-body items-center px-6 py-12 text-center">
          {code !== undefined && (
            <p className="text-7xl font-bold tracking-tight text-error md:text-8xl">
              {code}
            </p>
          )}
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            {title}
          </h1>
          <p className="my-4 max-w-md text-base text-base-content/70">{message}</p>
          {action}
        </div>
      </div>
    </div>
  );
}
