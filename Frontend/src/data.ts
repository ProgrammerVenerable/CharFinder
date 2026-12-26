export type Role = "main" | "supporting" | "antagonist" | "minor" | "love interest";

export type Series = {
    id: number;
    title: string;
    coverImageUrl: string | null;
    alternativeTitles: string[];
}

// Same shape the API returns: relatedCharacterId is the *other* character.
export type Relationship = {
    characterId: number;
    relatedCharacterId: number;
    relatedName: string;
    relatedImageUrl: string | null;
    type: string;
};

export type Characters = {
    id: number;
    seriesId: number;
    seriesTitle: string
    name: string;
    aliases?: string[];
    imageUrl: string | null;
    role: Role;
    summary: string;
    firstAppearanceChapter: number;
    organisation?: string[];
    race?: string;
    relationships?: Relationship[];
}

const series1: Series = {
    id: 1,
    title: "Pick Up a Grimoire, Become a Mage",
    coverImageUrl: "https://placehold.co/200x300",
    alternativeTitles: ["A Grimoire Changed My Fate", "Madoseoreul Jupda Mabeopsaga Doeda", "마도서를 줍다 마법사가 되다"],
}

const char1: Characters = {
    id: 1,
    seriesId: series1.id,
    seriesTitle: "Pick Up a Grimoire, Become a Mage",
    name: "Kim Yohan",
    imageUrl: "https://placehold.co/200x300",
    role: "main",
    summary: "Main Protaganist, broke college student",
    firstAppearanceChapter: 1,
    relationships: [{ characterId: 1, relatedCharacterId: 2, relatedName: "Grizzly", type: "familiar", relatedImageUrl: null }]
}

const char2: Characters = {
    id: 2,
    seriesId: series1.id,
    seriesTitle: "Pick Up a Grimoire, Become a Mage",
    name: "Grizzly",
    imageUrl: "https://placehold.co/200x300",
    role: "main",
    aliases: ["Invisible vampire"],
    summary: "The creature that comes out of the Mysteries Of Insects Grimoire. Loves meat and milk",
    firstAppearanceChapter: 1,
    relationships: [{ characterId: 2, relatedCharacterId: 1, relatedName: "Kim Yohan", type: "master", relatedImageUrl: null }]
}

const char3: Characters = {
    id: 3,
    seriesId: series1.id,
    seriesTitle: "Pick Up a Grimoire, Become a Mage",
    name: "Shin Sion",
    imageUrl: "https://placehold.co/200x300",
    role: "main",
    summary: "Secret agent investigating paranormal incidents within the country, carries a sword",
    firstAppearanceChapter: 3,
}

const series2: Series = {
    id: 2,
    title: "The Tale of Cultivation and Demon Extermination",
    coverImageUrl: "https://placehold.co/200x300",
    alternativeTitles: ["Cultivation and Exorcism Story",  "Chronicles of the Demon Slayer"]
}

const char4: Characters = {
    id: 4,
    seriesId: series2.id,
    seriesTitle: "The Tale of Cultivation and Demon Extermination",
    name: "Mongryeon",
    imageUrl: "https://placehold.co/200x300",
    role: "main",
    aliases: ["Head of the Gwisu Temple"], //TODO
    summary: "Leader of the Gwisu Temple",
    race: "Dokkaebis",
    firstAppearanceChapter: 1,
    organisation: ["Gwisu Temple"],
    relationships: [{ characterId: 4, relatedCharacterId: 5, relatedName: "Yise", type: "disciple", relatedImageUrl: null }]
}

const char5: Characters = {
    id: 5,
    seriesId: series2.id,
    name: "Yise",
    seriesTitle: "The Tale of Cultivation and Demon Extermination",
    imageUrl: "https://placehold.co/200x300",
    role: "main",
    summary: "Main protaginist, deeply hates demons and could rival luffy in eating",
    race: "Dokkaebis",
    firstAppearanceChapter: 1,
    organisation: ["Gwisu Temple"],
    relationships: [{ characterId: 5, relatedCharacterId: 4, relatedName: "Mongryeon", type: "master", relatedImageUrl: null }]
}

const char6: Characters = {
    id: 6,
    seriesId: series2.id,
    seriesTitle: "The Tale of Cultivation and Demon Extermination",
    name: "Gong-Ah",
    imageUrl: "https://placehold.co/200x300",
    role: "supporting",
    summary: "Resident of Gwisu temple and one of the first friends of Yise",
    race: "Dokkaebis",
    firstAppearanceChapter: 1,
    organisation: ["Gwisu Temple"]
}

export function findSeriesName(series: Series[], id: number) {
    const matchedSeries = series.find((s) => s.id === id);
    if (!matchedSeries) {
        throw new Error("Include the missing series");
    }
    return matchedSeries.title;
    
}

export function findSeries(series: Series[], id: number) {
    const matchedSeries = series.find((s) => s.id === id);
    return matchedSeries;
}

export function findCharacter(characters: Characters[], id: number) {
    const matchedSeries = characters.find((c) => c.id === id);
    return matchedSeries;
}


export const SERIES = [
    series1,
    series2
];

export const CHARACTERS = [
    char1,
    char2,
    char3,
    char4,
    char5,
    char6
]