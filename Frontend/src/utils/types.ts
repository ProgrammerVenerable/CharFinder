export type Role =
  | "main"
  | "supporting"
  | "antagonist"
  | "minor"
  | "love interest";

export type Status = "pending" | "approved" | "rejected";

export type Series = {
  id: number;
  title: string;
  coverImageUrl: string | null;
  alternativeTitles: string[];
  status: Status;
};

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
  seriesTitle: string;
  name: string;
  aliases?: string[];
  imageUrl: string | null;
  role: Role | null;
  summary: string;
  firstAppearanceChapter: number;
  organisation?: string[];
  race?: string;
  relationships?: Relationship[];
  status: Status;
};

export type DataResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};

// The logged-in user, from /api/auth/me.
export type User = {
  id: number;
  username: string;
  email: string;
  createdAt: string; // dates arrive as text in JSON
};
