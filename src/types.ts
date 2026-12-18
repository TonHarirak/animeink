export interface Anime {
  id: number;
  en: string;
  /** Japanese reading in rōmaji (AniList `title.romaji`), e.g. "Shingeki no Kyojin" */
  reading?: string;
  jp: string;
  year: number;
  type: string;
  eps: number;
  score: number;
  rank: number;
  members: string;
  status: string;
  studio: string;
  genres: string[];
  /** hue used by tone() to generate the placeholder gradient */
  h: number;
  synopsis: string;
  short: string;
  /** cover art URL (from AniList); absent for fallback data → gradient placeholder */
  image?: string;
}

export interface Character {
  id: number;
  name: string;
  jp: string;
  animeId: number;
  role: string;
  h: number;
  /** profile rows; synthesised from API fields or authored in fallback data */
  info: [string, string][];
  quote: string;
  sections: [string, string][];
  /** portrait URL (from AniList); absent for fallback data → gradient placeholder */
  image?: string;
  /** MAL favourites count — used to rank "popular characters" */
  favorites?: number;
}

/** Catalog = the anime list plus every character we know, from one source. */
export interface Catalog {
  anime: Anime[];
  characters: Character[];
  /** current-season anime (from AniList, current season), for the home seasonal rail */
  seasonal: Anime[];
  /** where the data came from, surfaced in the UI */
  source: 'anilist' | 'fallback';
}

/** Curated lore fields AniList does not provide (power/weapon/affiliation, etc.). */
export interface CharOverride {
  gender?: string;
  age?: string;
  height?: string;
  weight?: string;
  power?: string;
  weapon?: string;
  affiliation?: string;
}

export type WatchStatus = 'want' | 'watching' | 'done';

export interface MyListEntry {
  status?: WatchStatus | null;
  rating?: number;
}

export type MyList = Record<string, MyListEntry>;

export interface Stats {
  games: number;
  totalScore: number;
  totalQ: number;
  best: Record<string, number>;
}

export type Theme = 'light' | 'dark';
export type Page = 'home' | 'browse' | 'mylist' | 'detail' | 'char' | 'quiz';
export type QuizView = 'hub' | 'play' | 'done';
export type Difficulty = 'easy' | 'normal' | 'hard';
export type QuizMode = 'char' | 'anime' | 'song';

export interface Question {
  prompt: string;
  /** gradient fallback background for the media frame */
  bg: string;
  /** real image (anime cover / character portrait) shown over the gradient */
  img?: string;
  sil: boolean;
  song: boolean;
  seed?: number;
  hint: string;
  opts: string[];
  answer: string;
}
