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
import { MatrimonialProfile } from '../types';
import { INITIAL_SHOWCASE_PROFILES } from '../data/constants';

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
  const [profiles, setProfiles] = useState<MatrimonialProfile[]>(() =>
    sortFeaturedFirst(INITIAL_SHOWCASE_PROFILES)
  );
  const [lastVisible, setLastVisible] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  const loadInitial = useCallback(async () => {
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

      setLastVisible(snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null);
      setHasMore(snap.docs.length === PAGE_SIZE);

      if (liveDocs.length >= 4) {
        setProfiles(sortFeaturedFirst(liveDocs));
      } else if (liveDocs.length > 0) {
        setProfiles(sortFeaturedFirst([...liveDocs, ...INITIAL_SHOWCASE_PROFILES]));
      } else {
        setProfiles(sortFeaturedFirst(INITIAL_SHOWCASE_PROFILES));
      }
    } catch {
      setProfiles(sortFeaturedFirst(INITIAL_SHOWCASE_PROFILES));
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial();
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

      setLastVisible(snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null);
      setHasMore(snap.docs.length === PAGE_SIZE);

      if (nextDocs.length > 0) {
        setProfiles((prev) => {
          const seen = new Set(prev.map((item) => item.id));
          const merged = [...prev, ...nextDocs.filter((item) => !seen.has(item.id))];
          return sortFeaturedFirst(merged);
        });
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [lastVisible, loadingMore, hasMore]);

  return { profiles, loading, loadingMore, hasMore, loadMore, refresh: loadInitial };
}
