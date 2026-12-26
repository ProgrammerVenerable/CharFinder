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

export function ErrorCard({
  message = "We couldn't load this page. Check your connection and try again.",
}: {
  message?: string;
}) {
  return (
    <div role="alert" className="mx-auto max-w-xl py-12">
      <div className="card bg-base-100 bg-linear-to-br from-error/5 to-error/15">
        <div className="card-body items-center px-6 py-12 text-center">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-base text-base-content/70">{message}</p>
          <button
            className="btn btn-primary mt-6"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
