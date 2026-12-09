import { useState } from "react";
import { CHARACTERS, findSeriesName, SERIES } from "./data.js";
import type { Character, Series } from "./data.js";

type SearchBarProps = {
    value: string;
    onSearchChange: (searchText: string) => void;
}

function SearchBar ({ value, onSearchChange }: SearchBarProps){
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
        <input type="search" required placeholder="Search" value={ value } onChange={(e) => onSearchChange(e.target.value)} />
    </label>
    )
}

function SearchCard ({ value, onSearchChange }: SearchBarProps) {
    return (
        <div className="card bg-base-100 w-full shadow-sm">
            <div className="card-body">
                <h2 className="card-title">Search series or character</h2>
                <SearchBar value={ value } onSearchChange={ onSearchChange } />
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

function SeriesList ({ series, searchText }: { series: Series[], searchText: string }) {
    const text = searchText.toLowerCase().trim();
    const matches = text ? series.filter((s) => 
        s.title.toLowerCase().includes(text) || 
        s.alternativeTitles.some((t) => t.toLowerCase().includes(text))
        ) 
        : series;
    const allSeries = matches.map((s) => {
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

function SeriesPage({ series }: { series: Series[]}) {
    const [ searchText, setSearchText ] = useState("");
    return (
        <>
            <SearchCard value={ searchText } onSearchChange={ setSearchText } />
            <SeriesList series={ series } searchText=  { searchText } />
        </>
    )
}

function CharacterCard({ c, seriesName }: { c: Character, seriesName: string }) {
    return (
        <div className="card bg-base-100 shadow-sm">
            <figure>
                <img
                src= { c.imageUrl }
                alt= { c.name } />
            </figure>
            <div className="card-body">
                <h2 className="card-title">{ c.name }</h2>
                <p>{ seriesName }</p>
            </div>
        </div>
    )
}

function CharacterList({ characters, searchText }: { characters: Character[], searchText: string }) {
    const text = searchText.toLowerCase().trim();
    const matches = searchText ? characters.filter((c) => 
        c.name.toLowerCase().includes(text) || c.aliases?.some((n) => n.toLowerCase().includes(text))
    ) : characters;
    const allCharacters = matches.map((c) => {
        const seriesName = findSeriesName(SERIES, c.seriesId);
        return (
            <CharacterCard c={ c } seriesName= { seriesName } key={ c.id }/>
        )
    });

    return (
        <div className=" gap-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 mt-6">
            { allCharacters }
        </div>
    )    
}

function CharacterPage({ characters }: { characters: Character[]}) {
    const [ searchText, setSearchText ] = useState("");
    return (
        <>
            <SearchCard value={ searchText } onSearchChange={ setSearchText } />
            <CharacterList characters={ characters } searchText=  { searchText } />
        </>
    )
}

function HomePage({ series, characters }: { series: Series[], characters: Character[] }) {
    const [ searchText, setSearchText ] = useState("");
    return (
        <>
            <SearchCard value={ searchText } onSearchChange={ setSearchText } />
            <SeriesList series={ series } searchText={ searchText } />
            <CharacterList characters={ characters } searchText=  { searchText } />
        </>
    )
}



export default function App() {
    return (
        <div className="p-8">
            <HomePage series={ SERIES } characters={ CHARACTERS } />
        </div>
    )
}