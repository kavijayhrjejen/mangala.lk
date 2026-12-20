import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  DocumentData,
  getDocs,
  limit,
  orderBy,
  query,
  QueryDocumentSnapshot,
  startAfter,
} from 'firebase/firestore';
import { db, isProfileFeatured } from '../lib/firebase';
import {
  cacheProfiles,
  getDirectoryCache,
  setDirectoryCache,
} from '../lib/profileCache';
import { MatrimonialProfile } from '../types';

const PAGE_SIZE = 12;

function sortFeaturedFirst(list: MatrimonialProfile[]): MatrimonialProfile[] {
  return [...list].sort((a, b) => {
    const aFeat = isProfileFeatured(a.featuredUntil) ? 1 : 0;
    const bFeat = isProfileFeatured(b.featuredUntil) ? 1 : 0;
    if (aFeat !== bFeat) return bFeat - aFeat;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function useProfiles() {
  const initialCache = getDirectoryCache();

  const [profiles, setProfiles] = useState<MatrimonialProfile[]>(
    () => initialCache?.profiles ?? []
  );
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(
    () => initialCache?.lastVisible ?? null
  );
  const [hasMore, setHasMore] = useState<boolean>(() => initialCache?.hasMore ?? false);
  const [loading, setLoading] = useState<boolean>(() => !initialCache);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const loadInitial = useCallback(async (forceRefresh = false) => {
    const cached = !forceRefresh ? getDirectoryCache() : null;
    if (cached) {
      setProfiles(cached.profiles);
      setLastVisible(cached.lastVisible);
      setHasMore(cached.hasMore);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const q = query(
        collection(db, 'profiles'),
        orderBy('createdAt', 'desc'),
        limit(PAGE_SIZE)
      );
      const snap = await getDocs(q);
      const liveDocs: MatrimonialProfile[] = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MatrimonialProfile, 'id'>),
        }))
        .filter((p) => p.isLive !== false && p.isPaused !== true);

      const sorted = sortFeaturedFirst(liveDocs);
      const lastDoc = snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null;
      const more = snap.docs.length === PAGE_SIZE;

      setDirectoryCache({
        profiles: sorted,
        lastVisible: lastDoc,
        hasMore: more,
      });

      setLastVisible(lastDoc);
      setHasMore(more);
      setProfiles(sorted);
    } catch {
      setProfiles([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial(false);
  }, [loadInitial]);

  const loadMore = useCallback(async () => {
    if (!lastVisible || loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const q = query(
        collection(db, 'profiles'),
        orderBy('createdAt', 'desc'),
        startAfter(lastVisible),
        limit(PAGE_SIZE)
      );
      const snap = await getDocs(q);
      const nextDocs: MatrimonialProfile[] = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MatrimonialProfile, 'id'>),
        }))
        .filter((p) => p.isLive !== false && p.isPaused !== true);

      cacheProfiles(nextDocs);
      const lastDoc = snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null;
      const more = snap.docs.length === PAGE_SIZE;
      setLastVisible(lastDoc);
      setHasMore(more);

      if (nextDocs.length > 0) {
        setProfiles((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const merged = sortFeaturedFirst([
            ...prev,
            ...nextDocs.filter((item) => !seen.has(item.id)),
          ]);
          setDirectoryCache({
            profiles: merged,
            lastVisible: lastDoc,
            hasMore: more,
          });
          return merged;
        });
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [lastVisible, loadingMore, hasMore]);

  return {
    profiles,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    refresh: () => loadInitial(true),
  };
}
