import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";

// The numbers to show: first, last, and a run of three around the current page.
// "gap" becomes a "…":  page 1 of 11 gives 1 2 3 … 11
//                       page 6 of 11 gives 1 … 5 6 7 … 11
function pagesToShow(page: number, totalPages: number): (number | "gap")[] {
  // Keep the run of three inside 1..totalPages.
  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const numbers = [...new Set([1, start, start + 1, start + 2, totalPages])]
    .filter((n) => n <= totalPages)
    .sort((a, b) => a - b);

  return numbers.flatMap((n, i) => {
    const skipped = i === 0 ? 0 : n - numbers[i - 1] - 1;
    if (skipped === 0) return [n];
    // A "…" standing in for a single page may as well be that page.
    if (skipped === 1) return [n - 1, n];
    return ["gap" as const, n];
  });
}

const box =
  "flex size-8 items-center justify-center rounded-box text-sm font-semibold sm:size-9";

function PageLink({
  page,
  label,
  children,
}: {
  page: number;
  label: string;
  children: ReactNode;
}) {
  const [searchParams] = useSearchParams();

  // Copy the current params so the search text (?q=...) is kept.
  const next = new URLSearchParams(searchParams);
  if (page === 1) {
    next.delete("page");
  } else {
    next.set("page", String(page));
  }

  return (
    <Link
      to={`?${next}`}
      aria-label={label}
      onClick={() => window.scrollTo(0, 0)}
      className={`${box} bg-base-100 transition-colors hover:bg-base-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary`}
    >
      {children}
    </Link>
  );
}

function ArrowButton({
  page,
  disabled,
  label,
  path,
}: {
  page: number;
  disabled: boolean;
  label: string;
  path: string;
}) {
  const icon = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );

  if (disabled) {
    return (
      <button
        disabled
        aria-label={label}
        className={`${box} cursor-not-allowed bg-base-100 text-base-content/30`}
      >
        {icon}
      </button>
    );
  }
  return (
    <PageLink page={page} label={label}>
      {icon}
    </PageLink>
  );
}

// < 1 2 3 … 11 >   Shows nothing when everything fits on one page.
export function Pagination({
  page,
  pageSize,
  total,
}: {
  page: number;
  pageSize: number;
  total: number;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages === 1 && page === 1) return null;

  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-1 sm:gap-2"
    >
      <ArrowButton
        // Past the last page (e.g. an old link), go back to the last real one.
        page={Math.min(page - 1, totalPages)}
        disabled={page <= 1}
        label="Previous page"
        path="m15 18-6-6 6-6"
      />
      {pagesToShow(page, totalPages).map((n, i) => {
        if (n === "gap") {
          return (
            <span
              key={`gap-${i}`}
              aria-hidden="true"
              className={`${box} text-base-content/50`}
            >
              …
            </span>
          );
        }
        if (n === page) {
          return (
            <span
              key={n}
              aria-current="page"
              className={`${box} bg-primary text-primary-content`}
            >
              {n}
            </span>
          );
        }
        return (
          <PageLink key={n} page={n} label={`Page ${n}`}>
            {n}
          </PageLink>
        );
      })}
      <ArrowButton
        page={page + 1}
        disabled={page >= totalPages}
        label="Next page"
        path="m9 18 6-6-6-6"
      />
    </nav>
  );
}
