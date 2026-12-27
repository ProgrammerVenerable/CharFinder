type SearchBarProps = {
  value: string;
  onSearchChange: (searchText: string) => void;
};

// value, what is typed and seen on the search bar.
// onSearchChange, the function to show what the user typed
function SearchBar({ value, onSearchChange }: SearchBarProps) {
  return (
    <label className="input h-11 w-full bg-base-100 transition-colors focus-within:border-primary focus-within:outline-primary">
      <svg
        className="h-[1em] opacity-50"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
      >
        <g
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="2.5"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.3-4.3"></path>
        </g>
      </svg>
      <input
        type="search"
        required
        placeholder="Search"
        maxLength={100} // the backend rejects longer searches
        value={value}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </label>
  );
}

// target, what the search bar is for, 1. both series or characters 2. a prticular series
type SearchCardProps = {
  value: string;
  onSearchChange: (searchText: string) => void;
  target?: string;
};

export function SearchCard({
  value,
  onSearchChange,
  target = "series or character",
}: SearchCardProps) {
  return (
    <div className="card mb-8 w-full bg-linear-to-r from-primary/5 to-primary/20">
      <div className="card-body gap-3 p-4 sm:p-6">
        <h2 className="card-title text-lg sm:text-xl">Search {target}</h2>
        <SearchBar value={value} onSearchChange={onSearchChange} />
      </div>
    </div>
  );
}
