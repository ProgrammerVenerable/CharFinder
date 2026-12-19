type SearchBarProps = {
  value: string;
  onSearchChange: (searchText: string) => void;
};

// value, what is typed and seen on the search bar.
// onSearchChange, the function to show what the user typed
function SearchBar({ value, onSearchChange }: SearchBarProps) {
  return (
    <label className="input w-full">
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
    <div className="card bg-base-100 w-full shadow-sm">
      <div className="card-body">
        <h2 className="card-title">Search {target}</h2>
        <SearchBar value={value} onSearchChange={onSearchChange} />
      </div>
    </div>
  );
}
