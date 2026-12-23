import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import {
  Upload,
  Trash2,
  Lock,
  Globe,
  Check,
  Mic,
  Square,
  EyeOff,
} from 'lucide-react';
import { db, isProfilePhotoBlurred } from '../lib/firebase';
import { cacheProfile, invalidateDirectoryCache } from '../lib/profileCache';
import {
  compressAndUploadImage,
  compressImageClientSide,
  uploadVoiceBioAudio,
} from '../lib/imageCompression';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import {
  EDUCATION_LEVELS,
  HEIGHT_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  RELIGIONS,
  SRI_LANKAN_DISTRICTS,
} from '../data/constants';
import { getMaritalStatusLabel } from '../lib/maritalStatus';
import { Gender, MaritalStatus } from '../types';
import { ProfileImage } from '../components/ProfileImage';

const MAX_VOICE_SECONDS = 15;

export const CreateProfilePage: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const { firebaseUser, userRecord, myProfile, loadingAuth } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [age, setAge] = useState('27');
  const [gender, setGender] = useState<Gender | ''>('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus | ''>('');
  const [hasChildren, setHasChildren] = useState<boolean>(false);
  const [childrenCount, setChildrenCount] = useState('');
  const [height, setHeight] = useState<string>(HEIGHT_OPTIONS[7]);
  const [district, setDistrict] = useState<string>(SRI_LANKAN_DISTRICTS[0]);
  const [religion, setReligion] = useState<string>(RELIGIONS[0]);
  const [education, setEducation] = useState<string>(EDUCATION_LEVELS[0]);
  const [profession, setProfession] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isPhotoBlurred, setIsPhotoBlurred] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState(false);

  // Voice Note Bio (Max 15s)
  const [voiceBioUrl, setVoiceBioUrl] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Partner Preferences (Optional)
  const [prefMinAge, setPrefMinAge] = useState('');
  const [prefMaxAge, setPrefMaxAge] = useState('');
  const [prefDistricts, setPrefDistricts] = useState<string[]>([]);
  const [prefReligion, setPrefReligion] = useState('');
  const [prefEducation, setPrefEducation] = useState('');

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [compressionNote, setCompressionNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (myProfile) {
      setName(myProfile.name || userRecord?.displayName || '');
      setAge(String(myProfile.age || 27));
      setGender(myProfile.gender || 'female');
      setMaritalStatus(myProfile.maritalStatus || userRecord?.maritalStatus || '');
      setHasChildren(Boolean(myProfile.hasChildren ?? userRecord?.hasChildren));
      setChildrenCount(myProfile.childrenCount || userRecord?.childrenCount || '');
      setHeight(myProfile.height || HEIGHT_OPTIONS[7]);
      setDistrict(myProfile.district || SRI_LANKAN_DISTRICTS[0]);
      setReligion(myProfile.religion || RELIGIONS[0]);
      setEducation(myProfile.education || EDUCATION_LEVELS[0]);
      setProfession(myProfile.profession || '');
      setContactPhone(myProfile.contactPhone || userRecord?.phone || '');
      setBio(myProfile.bio || '');
      setPhotos(myProfile.photos || []);
      setIsPhotoBlurred(isProfilePhotoBlurred(myProfile));
      setVoiceBioUrl(myProfile.voiceBioUrl || '');
      setIsPaused(Boolean(myProfile.isPaused));

      if (myProfile.partnerPreferences) {
        setPrefMinAge(
          myProfile.partnerPreferences.minAge
            ? String(myProfile.partnerPreferences.minAge)
            : ''
        );
        setPrefMaxAge(
          myProfile.partnerPreferences.maxAge
            ? String(myProfile.partnerPreferences.maxAge)
            : ''
        );
        setPrefDistricts(myProfile.partnerPreferences.preferredDistricts || []);
        setPrefReligion(myProfile.partnerPreferences.preferredReligion || '');
        setPrefEducation(myProfile.partnerPreferences.preferredEducation || '');
      }
    } else if (userRecord) {
      if (!name && userRecord.displayName) setName(userRecord.displayName);
      if (!contactPhone && userRecord.phone) setContactPhone(userRecord.phone);
      if (!gender && userRecord.gender) setGender(userRecord.gender);
      if (!maritalStatus && userRecord.maritalStatus) {
        setMaritalStatus(userRecord.maritalStatus);
        setHasChildren(Boolean(userRecord.hasChildren));
        setChildrenCount(userRecord.childrenCount || '');
      }
    }
  }, [myProfile, userRecord]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;
    if (photos.length >= 4) {
      setError('Maximum 4 photographs allowed per profile.');
      return;
    }

    setError('');
    setCompressionNote('');
    setUploadingPhoto(true);
    const watermark = siteSettings.siteName || 'mangala.lk';

    try {
      const result = await compressAndUploadImage(file, `profiles/${firebaseUser.uid}`, {
        maxWidthOrHeight: 800,
        maxSizeMB: 0.15,
        initialQuality: 0.72,
        watermarkText: watermark,
      });
      setPhotos((prev) => [...prev, result.url]);
      setCompressionNote(
        `Watermarked & optimized to WebP (${result.originalSizeKB} KB → ${result.compressedSizeKB} KB)`
      );
    } catch {
      try {
        const compressed = await compressImageClientSide(file, {
          maxWidthOrHeight: 800,
          maxSizeMB: 0.12,
          initialQuality: 0.72,
          watermarkText: watermark,
        });
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(compressed.blob);
        });
        URL.revokeObjectURL(compressed.previewUrl);
        setPhotos((prev) => [...prev, dataUrl]);
        setCompressionNote(
          `Watermarked & optimized to WebP (${compressed.originalSizeKB} KB → ${compressed.compressedSizeKB} KB)`
        );
      } catch (innerErr) {
        setError(
          innerErr instanceof Error ? innerErr.message : 'Could not process the selected photo.'
        );
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    if (!firebaseUser) return;
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';

      const recorder = new MediaRecorder(stream, {
        ...(preferredMime ? { mimeType: preferredMime } : {}),
        audioBitsPerSecond: 24000, // Compact ~45KB-150KB for 15s voice bio
      });

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, {
          type: preferredMime || 'audio/webm',
        });
        if (blob.size < 200) return;

        setUploadingAudio(true);
        try {
          const uploaded = await uploadVoiceBioAudio(blob, firebaseUser.uid);
          setVoiceBioUrl(uploaded.url);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not save voice recording.');
        } finally {
          setUploadingAudio(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev + 1 >= MAX_VOICE_SECONDS) {
            stopRecording();
            return MAX_VOICE_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setError('Microphone permission denied or unavailable. You may upload an audio file instead.');
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;

    setError('');
    setUploadingAudio(true);
    try {
      const uploaded = await uploadVoiceBioAudio(file, firebaseUser.uid);
      setVoiceBioUrl(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Audio upload failed.');
    } finally {
      setUploadingAudio(false);
    }
  };

  const togglePrefDistrict = (d: string) => {
    setPrefDistricts((prev) =>
      prev.includes(d) ? prev.filter((item) => item !== d) : [...prev, d]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord) return;

    setError('');
    if (!gender) {
      setError(t.selectGenderError);
      return;
    }
    if (!maritalStatus) {
      setError(t.selectMaritalStatusError);
      return;
    }
    const parsedAge = Number(age);
    if (Number.isNaN(parsedAge) || parsedAge < 18 || parsedAge > 80) {
      setError('Age must be between 18 and 80.');
      return;
    }
    if (name.trim().length < 2 || profession.trim().length < 2 || contactPhone.trim().length < 9) {
      setError('Please complete your name, profession, and contact phone number.');
      return;
    }

    setSaving(true);
    try {
      const nowIso = new Date().toISOString();
      const resolvedHasChildren = maritalStatus === 'never_married' ? false : hasChildren;
      const resolvedChildrenCount =
        maritalStatus !== 'never_married' && resolvedHasChildren ? childrenCount.trim() : '';

      const profilePayload = {
        uid: firebaseUser.uid,
        profileCode: myProfile?.profileCode || userRecord.profileCode,
        name: name.trim(), // Stored internally ONLY for /manage staff reference — NEVER shown publicly
        age: parsedAge,
        gender,
        maritalStatus,
        hasChildren: resolvedHasChildren,
        childrenCount: resolvedChildrenCount,
        height,
        district,
        religion,
        education,
        profession: profession.trim(),
        bio: bio.trim(),
        contactPhone: '',
        hasContactPhone: true,
        photos,
        isPhotoBlurred,
        photoPrivacy: isPhotoBlurred ? ('locked' as const) : ('public' as const),
        voiceBioUrl: voiceBioUrl || '',
        partnerPreferences: {
          ...(prefMinAge ? { minAge: Number(prefMinAge) } : {}),
          ...(prefMaxAge ? { maxAge: Number(prefMaxAge) } : {}),
          preferredDistricts: prefDistricts,
          ...(prefReligion ? { preferredReligion: prefReligion } : {}),
          ...(prefEducation ? { preferredEducation: prefEducation } : {}),
        },
        isPaused,
        isVerified: myProfile?.isVerified ?? false,
        featuredUntil: myProfile?.featuredUntil ?? null,
        lastActiveAt: nowIso,
        isLive: true,
        createdAt: myProfile?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      // Write phone number to protected private subcollection; fall back gracefully if rules not yet deployed
      let privateSaved = false;
      try {
        await setDoc(
          doc(db, 'profiles', firebaseUser.uid, 'private', 'contact'),
          {
            contactPhone: contactPhone.trim(),
            updatedAt: nowIso,
          },
          { merge: true }
        );
        privateSaved = true;
      } catch {
        privateSaved = false;
      }

      const finalPayload = privateSaved
        ? profilePayload
        : { ...profilePayload, contactPhone: contactPhone.trim() };

      await setDoc(doc(db, 'profiles', firebaseUser.uid), finalPayload, { merge: true });
      cacheProfile({
        id: firebaseUser.uid,
        ...finalPayload,
        contactPhone: contactPhone.trim(),
      });
      invalidateDirectoryCache();

      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          hasProfile: true,
          profileId: firebaseUser.uid,
          displayName: name.trim(),
          gender,
          maritalStatus,
          hasChildren: resolvedHasChildren,
          childrenCount: resolvedChildrenCount,
          phone: contactPhone.trim(),
          lastActiveAt: nowIso,
          updatedAt: nowIso,
        });
      } catch {
        // user doc sync optional
      }

      navigate(`/proposals/${firebaseUser.uid}`, {
        state: { prefetchedProfile: { id: firebaseUser.uid, ...profilePayload } },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.replace('Firebase: ', '')
          : 'Failed to publish profile. Please ensure Firestore rules are deployed.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="h-96 animate-pulse border border-[#E6DFD3] bg-white" />
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <div className="border border-[#E6DFD3] bg-white p-8">
          <h1 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            {t.createProfileTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5E554E]">
            {t.authSubtitle}
          </p>
          <Link
            to="/auth?next=/create-profile"
            className="mt-6 inline-flex min-h-[46px] items-center justify-center bg-[#6B1D2F] px-6 py-3 text-sm font-medium text-white hover:bg-[#541524]"
          >
            {t.navSignIn}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="border-b border-[#E6DFD3] pb-6">
        <p className="font-mono text-xs tabular-nums text-[#8A7F76]">
          {t.profileCodeLabel}: {myProfile?.profileCode || userRecord?.profileCode}
        </p>
        <h1 className="font-editorial mt-1 text-3xl font-semibold text-[#1F1A17]">
          {myProfile ? t.editProfileTitle : t.createProfileTitle}
        </h1>
        <p className="mt-2 text-sm text-[#5E554E]">{t.createProfileSubtitle}</p>
        <p className="mt-2 text-xs font-medium text-[#6B1D2F]">{t.instantLiveNotice}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-8 border border-[#E6DFD3] bg-white p-6 sm:p-8"
      >
        {error && (
          <div className="border border-[#6B1D2F]/40 bg-[#6B1D2F]/5 px-4 py-3 text-xs text-[#6B1D2F]">
            {error}
          </div>
        )}

        {/* Basic Identity */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldFullName} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#8A7F76]">{t.fieldFullNamePrivacyHint}</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldGenderPrompt} *
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`h-11 border px-3 font-medium transition-colors ${
                  gender === 'female'
                    ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                    : 'border-[#E6DFD3] bg-[#FAF7F2]/60 text-[#1F1A17] hover:border-[#6B1D2F]'
                }`}
              >
                {t.roleBrideOption}
              </button>
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`h-11 border px-3 font-medium transition-colors ${
                  gender === 'male'
                    ? 'border-[#2B3A4A] bg-[#2B3A4A] text-white'
                    : 'border-[#E6DFD3] bg-[#FAF7F2]/60 text-[#1F1A17] hover:border-[#2B3A4A]'
                }`}
              >
                {t.roleGroomOption}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldAge} *
            </label>
            <input
              type="number"
              min={18}
              max={80}
              required
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldMaritalStatus} *
            </label>
            <select
              required
              value={maritalStatus}
              onChange={(e) => {
                const next = e.target.value as MaritalStatus | '';
                setMaritalStatus(next);
                if (next === 'never_married' || next === '') {
                  setHasChildren(false);
                  setChildrenCount('');
                }
              }}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              <option value="">{t.selectMaritalStatusPlaceholder}</option>
              {MARITAL_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {getMaritalStatusLabel(status, t)}
                </option>
              ))}
            </select>
          </div>

          {maritalStatus && maritalStatus !== 'never_married' && (
            <div className="sm:col-span-2 grid grid-cols-1 gap-4 border border-[#E6DFD3] bg-[#FAF7F2]/60 p-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#1F1A17]">
                  {t.fieldHasChildren}
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setHasChildren(false);
                      setChildrenCount('');
                    }}
                    className={`h-11 border px-3 font-medium transition-colors ${
                      !hasChildren
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#6B1D2F]'
                    }`}
                  >
                    {t.noOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasChildren(true)}
                    className={`h-11 border px-3 font-medium transition-colors ${
                      hasChildren
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#6B1D2F]'
                    }`}
                  >
                    {t.yesOption}
                  </button>
                </div>
              </div>

              {hasChildren && (
                <div>
                  <label className="block text-xs font-medium text-[#1F1A17]">
                    {t.fieldChildrenCount}
                  </label>
                  <input
                    type="text"
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(e.target.value)}
                    placeholder={t.childrenCountPlaceholder}
                    className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-white px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldHeight} *
            </label>
            <select
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              {HEIGHT_OPTIONS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldDistrict} *
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              {SRI_LANKAN_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldReligion} *
            </label>
            <select
              value={religion}
              onChange={(e) => setReligion(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              {RELIGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldEducation} *
            </label>
            <select
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              {EDUCATION_LEVELS.map((ed) => (
                <option key={ed} value={ed}>
                  {ed}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldProfession} *
            </label>
            <input
              type="text"
              required
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              placeholder="e.g. Civil Engineer, Medical Officer, Lecturer"
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldContactPhone} *
            </label>
            <input
              type="tel"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="077 123 4567"
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.fieldBio} *
            </label>
            <textarea
              required
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share a dignified overview of your background, career, and personal values."
              className="mt-1.5 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 p-3 text-sm leading-relaxed text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Client-side Watermarked WebP Photo Upload */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label className="text-sm font-semibold text-[#1F1A17]">{t.fieldPhotos}</label>
            <span className="text-xs text-[#8A7F76]">{t.photoLimitNote}</span>
          </div>

          {compressionNote && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6B1D2F]">
              <Check className="h-3.5 w-3.5" />
              <span>{compressionNote}</span>
            </p>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((url, idx) => (
              <div
                key={url.slice(0, 32) + idx}
                className="relative aspect-[3/4] overflow-hidden border border-[#E6DFD3] bg-[#F2ECE2]"
              >
                <ProfileImage
                  src={url}
                  alt={`Upload ${idx + 1}`}
                  gender={gender || 'female'}
                  isProtected={isPhotoBlurred}
                  priority={true}
                  aspectClass="aspect-[3/4]"
                  size="sm"
                />
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  aria-label="Remove photo"
                  className="absolute right-1.5 top-1.5 z-20 flex h-7 w-7 items-center justify-center bg-[#1F1A17]/80 text-white hover:bg-[#6B1D2F]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}

            {photos.length < 4 && (
              <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center border border-dashed border-[#B89352] bg-[#FAF7F2]/60 p-4 text-center transition-colors hover:border-[#6B1D2F] hover:bg-[#FAF7F2]">
                <Upload className="h-5 w-5 text-[#6B1D2F]" />
                <span className="mt-2 text-xs font-medium text-[#1F1A17]">
                  {uploadingPhoto ? t.compressingPhoto : t.uploadPhotoBtn}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingPhoto}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Photo Privacy Toggle Control */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <p className="text-sm font-semibold text-[#1F1A17]">{t.photoPrivacyTitle}</p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setIsPhotoBlurred(false)}
              className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                !isPhotoBlurred
                  ? 'border-[#6B1D2F] bg-[#6B1D2F]/[0.04]'
                  : 'border-[#E6DFD3] bg-white hover:border-[#B89352]'
              }`}
            >
              <Globe
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  !isPhotoBlurred ? 'text-[#6B1D2F]' : 'text-[#8A7F76]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#1F1A17]">{t.photoPrivacyPublic}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E554E]">
                  {t.photoPrivacyPublicDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsPhotoBlurred(true)}
              className={`flex items-start gap-3 border p-4 text-left transition-colors ${
                isPhotoBlurred
                  ? 'border-[#6B1D2F] bg-[#6B1D2F]/[0.04]'
                  : 'border-[#E6DFD3] bg-white hover:border-[#B89352]'
              }`}
            >
              <Lock
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isPhotoBlurred ? 'text-[#6B1D2F]' : 'text-[#8A7F76]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#1F1A17]">{t.photoPrivacyLocked}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E554E]">
                  {t.photoPrivacyLockedDesc}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Optional Voice Note / Audio Bio (Max 15 Seconds) */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <p className="text-sm font-semibold text-[#1F1A17]">{t.voiceBioSectionTitle}</p>
          <p className="mt-1 text-xs text-[#5E554E]">{t.voiceBioSectionDesc}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                disabled={uploadingAudio}
                onClick={startRecording}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#6B1D2F] bg-white px-4 py-2 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white disabled:opacity-60"
              >
                <Mic className="h-4 w-4" />
                <span>{t.recordVoiceBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex min-h-[42px] items-center gap-2 bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-white"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span className="tabular-nums">
                  {t.stopRecordingBtn} ({recordSeconds}s / {MAX_VOICE_SECONDS}s)
                </span>
              </button>
            )}

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F]">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingAudio ? 'Uploading...' : t.uploadAudioBtn}</span>
              <input
                type="file"
                accept="audio/*"
                disabled={uploadingAudio || isRecording}
                onChange={handleAudioFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {voiceBioUrl && (
            <div className="mt-4 flex flex-col gap-2 border border-[#E6DFD3] bg-[#FAF7F2] p-3 sm:flex-row sm:items-center sm:justify-between">
              <audio controls src={voiceBioUrl} className="h-9 flex-1" />
              <button
                type="button"
                onClick={() => setVoiceBioUrl('')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6B1D2F] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.removeVoiceBtn}</span>
              </button>
            </div>
          )}
        </div>

        {/* Optional Partner Preferences */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <p className="text-sm font-semibold text-[#1F1A17]">{t.preferencesTitle}</p>
          <p className="mt-1 text-xs text-[#5E554E]">{t.preferencesSubtitle}</p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#1F1A17]">
                {t.prefAgeRange}
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={18}
                  max={75}
                  value={prefMinAge}
                  onChange={(e) => setPrefMinAge(e.target.value)}
                  placeholder={t.filterAgeMin}
                  className="h-10 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm tabular-nums focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
                <input
                  type="number"
                  min={18}
                  max={75}
                  value={prefMaxAge}
                  onChange={(e) => setPrefMaxAge(e.target.value)}
                  placeholder={t.filterAgeMax}
                  className="h-10 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm tabular-nums focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1F1A17]">
                {t.prefReligion}
              </label>
              <select
                value={prefReligion}
                onChange={(e) => setPrefReligion(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              >
                <option value="">{t.allReligions}</option>
                {RELIGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1A17]">
                {t.prefEducation}
              </label>
              <select
                value={prefEducation}
                onChange={(e) => setPrefEducation(e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              >
                <option value="">Any Education Level</option>
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1F1A17]">
                {t.prefDistricts} ({prefDistricts.length} selected)
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SRI_LANKAN_DISTRICTS.map((d) => {
                  const active = prefDistricts.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => togglePrefDistrict(d)}
                      className={`border px-2.5 py-1 text-xs transition-colors ${
                        active
                          ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                          : 'border-[#E6DFD3] bg-[#FAF7F2]/60 text-[#5E554E] hover:border-[#6B1D2F]'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Pause / Hide Profile Control */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <label className="flex cursor-pointer items-start gap-3 border border-[#E6DFD3] bg-[#FAF7F2]/60 p-4">
            <input
              type="checkbox"
              checked={isPaused}
              onChange={(e) => setIsPaused(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#6B1D2F]"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F1A17]">
                <EyeOff className="h-4 w-4 text-[#6B1D2F]" />
                <span>{t.pauseProfileTitle}</span>
              </span>
              <p className="mt-1 text-xs text-[#5E554E]">{t.pauseProfileDesc}</p>
            </div>
          </label>
        </div>

        {/* Submit */}
        <div className="border-t border-[#E6DFD3] pt-6">
          <button
            type="submit"
            disabled={saving || uploadingPhoto || uploadingAudio || isRecording}
            className="min-h-[48px] w-full bg-[#6B1D2F] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#541524] disabled:opacity-60 sm:w-auto"
          >
            {saving
              ? 'Publishing...'
              : myProfile
                ? t.saveChangesBtn
                : t.publishProfileBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
