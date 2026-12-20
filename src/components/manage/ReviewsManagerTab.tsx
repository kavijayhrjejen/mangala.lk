import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { Star, Upload, Trash2, Edit3, Check } from 'lucide-react';
import { db } from '../../lib/firebase';
import { compressAndUploadImage, compressImageClientSide } from '../../lib/imageCompression';
import { useSiteConfig } from '../../contexts/SiteConfigContext';
import { ReviewItem } from '../../types';

export const ReviewsManagerTab: React.FC = () => {
  const { refreshSiteConfig } = useSiteConfig();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ReviewItem, 'id'>),
          }))
        );
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setLocation('');
    setRating(5);
    setText('');
    setPhotoUrl('');
  };

  const startEdit = (item: ReviewItem) => {
    setEditingId(item.id);
    setName(item.name);
    setLocation(item.location || '');
    setRating(item.rating || 5);
    setText(item.text);
    setPhotoUrl(item.photoUrl || '');
    setFeedback(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setFeedback(null);
    try {
      const res = await compressAndUploadImage(file, 'reviews', {
        maxWidthOrHeight: 800,
        maxSizeMB: 0.15,
        initialQuality: 0.72,
      });
      setPhotoUrl(res.url);
      setFeedback({
        type: 'ok',
        text: `Photo compressed to WebP (${res.originalSizeKB} KB → ${res.compressedSizeKB} KB).`,
      });
    } catch {
      try {
        const compressed = await compressImageClientSide(file, {
          maxWidthOrHeight: 800,
          maxSizeMB: 0.12,
          initialQuality: 0.72,
        });
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(compressed.blob);
        });
        URL.revokeObjectURL(compressed.previewUrl);
        setPhotoUrl(dataUrl);
        setFeedback({
          type: 'ok',
          text: `Photo compressed to ${compressed.compressedSizeKB} KB WebP.`,
        });
      } catch (err) {
        setFeedback({
          type: 'err',
          text: err instanceof Error ? err.message : 'Photo upload failed.',
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;

    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        name: name.trim(),
        location: location.trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        text: text.trim(),
        photoUrl: photoUrl.trim(),
      };

      if (editingId) {
        await updateDoc(doc(db, 'reviews', editingId), payload);
        setFeedback({ type: 'ok', text: 'Review updated on the home page.' });
      } else {
        await addDoc(collection(db, 'reviews'), {
          ...payload,
          createdAt: new Date().toISOString(),
        });
        setFeedback({ type: 'ok', text: 'New review published to the home page.' });
      }
      resetForm();
      void refreshSiteConfig();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to save review.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', id));
      if (editingId === id) resetForm();
      void refreshSiteConfig();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Could not delete review.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
          Home Page Reviews
        </h2>
        <p className="mt-1 text-xs text-[#5E554E]">
          Add, edit, or delete verified community reviews displayed on the home page.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
              : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
          }`}
        >
          {feedback.type === 'ok' && <Check className="h-4 w-4 text-[#6B1D2F]" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="border border-[#E6DFD3] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#1F1A17]">
            {editingId ? 'Edit Review' : 'Add New Review'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-[#8A7F76] hover:text-[#6B1D2F]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">Reviewer Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kasun & Malsha"
              className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 text-sm focus:border-[#6B1D2F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">District / City</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Colombo"
              className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 text-sm focus:border-[#6B1D2F] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">Star Rating (1–5)</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 text-sm focus:border-[#6B1D2F] focus:outline-none"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Stars
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1F1A17]">Review Text *</label>
          <textarea
            required
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share the customer's reflection..."
            className="mt-1 w-full border border-[#E6DFD3] p-3 text-sm focus:border-[#6B1D2F] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#1F1A17]">
            Optional Photo (Compressed WebP Upload or URL)
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            {photoUrl && (
              <img
                src={photoUrl}
                alt="Reviewer preview"
                referrerPolicy="no-referrer"
                className="h-10 w-10 border border-[#E6DFD3] object-cover"
              />
            )}
            <input
              type="text"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://... or upload"
              className="h-10 flex-1 border border-[#E6DFD3] px-3 text-xs focus:border-[#6B1D2F] focus:outline-none"
            />
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#6B1D2F] px-3.5 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Compressing...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="min-h-[42px] bg-[#6B1D2F] px-5 py-2 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
        >
          {saving ? 'Saving...' : editingId ? 'Update Review' : 'Publish Review'}
        </button>
      </form>

      {/* Published Reviews List */}
      <div className="border border-[#E6DFD3] bg-white">
        <div className="border-b border-[#E6DFD3] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#1F1A17]">
            Saved Reviews in Firestore ({reviews.length})
          </h3>
        </div>
        {reviews.length === 0 ? (
          <p className="px-5 py-8 text-xs text-[#8A7F76]">
            No custom reviews saved in Firestore yet. Default community reviews are currently shown on the home page until you add your first review here.
          </p>
        ) : (
          <div className="divide-y divide-[#E6DFD3]">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-start"
              >
                <div className="flex items-start gap-3">
                  {rev.photoUrl && (
                    <img
                      src={rev.photoUrl}
                      alt={rev.name}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 border border-[#E6DFD3] object-cover"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#1F1A17]">{rev.name}</p>
                      {rev.location && (
                        <span className="text-xs text-[#8A7F76]">· {rev.location}</span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i <= rev.rating
                              ? 'fill-[#B89352] text-[#B89352]'
                              : 'text-[#E6DFD3]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E554E]">{rev.text}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => startEdit(rev)}
                    className="inline-flex items-center gap-1 font-medium text-[#1F1A17] hover:text-[#6B1D2F]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rev.id)}
                    className="inline-flex items-center gap-1 font-medium text-[#6B1D2F] hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
