import { SERIES } from "./data.js";
import type { Series } from "./data.js";

type SearchBarProps = {
    value: string;
    onFilterChange: () => void;
}

function SearchBar ({ value, onFilterChange }: SearchBarProps){
    return (
    <label className="input w-full">
        <svg className="h-[1em] opacity-50" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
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
        <input type="search" required placeholder="Search" value={ value } onChange={onFilterChange} />
    </label>
    )
}

function SearchCard () {
    return (
        <div className="card bg-base-100 w-full shadow-sm">
            <div className="card-body">
                <h2 className="card-title">Search series or character</h2>
                <SearchBar value="" onFilterChange={() => {return}} />
                <div className="card-actions justify-end">
                <button className="btn btn-primary w-full">Filter</button>
                </div>
            </div>
        </div>
    )
}

function SeriesCard ({ s }: { s: Series }) {
    return (
        <div className="card bg-base-100 shadow-sm">
            <figure>
                <img
                src={ s.coverImageUrl }
                alt={ s.title } />
            </figure>
            <div className="card-body">
                <h2 className="card-title">{ s.title }</h2>
            </div>
        </div>
    )
}

function SeriesList ({ series }: { series: Series[] }) {
    const allSeries = series.map((s) => {
        return (
            <SeriesCard s={ s } key={ s.id }/>
        )
    });

    return (
        <div className=" gap-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6">
            { allSeries }
        </div>
    )
}



export default function App() {
    return (
        <div className="p-8">
            <SearchCard />
            <SeriesList series={SERIES} />
        </div>
    )
}