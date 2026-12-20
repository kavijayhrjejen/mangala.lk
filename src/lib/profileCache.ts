import { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { MatrimonialProfile } from '../types';

/**
 * Lightweight in-memory profile & directory cache for zero-wait profile transitions
 * and avoiding redundant Firestore reads when navigating back and forth.
 */
const profileByIdCache = new Map<string, MatrimonialProfile>();

interface DirectoryCacheState {
  profiles: MatrimonialProfile[];
  lastVisible: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  fetchedAt: number;
}

const DIRECTORY_TTL_MS = 60 * 1000; // 60s fresh window
let directoryCache: DirectoryCacheState | null = null;

export function getCachedProfile(id?: string): MatrimonialProfile | null {
  if (!id) return null;
  return profileByIdCache.get(id) ?? null;
}

export function cacheProfile(profile: MatrimonialProfile): void {
  profileByIdCache.set(profile.id, profile);
  if (directoryCache) {
    const idx = directoryCache.profiles.findIndex((p) => p.id === profile.id);
    if (profile.isPaused || profile.isLive === false) {
      if (idx >= 0) {
        directoryCache.profiles = directoryCache.profiles.filter((p) => p.id !== profile.id);
      }
    } else if (idx >= 0) {
      const next = [...directoryCache.profiles];
      next[idx] = profile;
      directoryCache.profiles = next;
    }
  }
}

export function cacheProfiles(list: MatrimonialProfile[]): void {
  for (const profile of list) {
    profileByIdCache.set(profile.id, profile);
  }
}

export function getDirectoryCache(): DirectoryCacheState | null {
  if (!directoryCache) return null;
  if (Date.now() - directoryCache.fetchedAt > DIRECTORY_TTL_MS) {
    return null;
  }
  return directoryCache;
}

export function setDirectoryCache(state: Omit<DirectoryCacheState, 'fetchedAt'>): void {
  cacheProfiles(state.profiles);
  directoryCache = {
    ...state,
    fetchedAt: Date.now(),
  };
}

export function invalidateDirectoryCache(): void {
  directoryCache = null;
}
