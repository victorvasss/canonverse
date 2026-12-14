// Shared data model for CanonVerse.
// Matches the Firestore structure of the prototype, so existing data keeps working.

export type MediaType = 'movie' | 'tv' | 'game' | 'book';
export type CanonVote = 'canon' | 'soft-canon' | 'non-canon';

export interface MediaItem {
  id: string;
  title: string;
  type: MediaType;
  year: number;
  era: string;
  releaseGroup?: string; // optional heading in release order, e.g. 'Predator films'
  release_date: string; // 'YYYY-MM-DD' or 'YYYY'
  chronology_order: number; // global in-universe order
  inUniverseDate?: string; // e.g. '19 BBY'
  plotSummary?: string;
  posterPath?: string; // TMDB image URL
}

export interface Era {
  order: number;
  media: MediaItem[];
}

export interface Franchise {
  id: string;
  title: string;
  posterURL?: string;
  bannerURL?: string;
  eraGrouping?: 'release'; // MCU: era groups follow release order
  releaseGroupOrder?: string[]; // order of the release-order headings; items name theirs in releaseGroup
  categories: Record<string, Era>; // key = era name
}

export interface UserData {
  username: string;
  progress: Record<string, boolean>; // mediaId -> consumed
  trackedFranchises: string[];
  canonRatings: Record<string, CanonVote>; // mediaId -> my vote
}

export interface MediaAggregate {
  // community result per item
  franchiseId: string;
  canon_votes: number;
  soft_canon_votes: number;
  non_canon_votes: number;
}
