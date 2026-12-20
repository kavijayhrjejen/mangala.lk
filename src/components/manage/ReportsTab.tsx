import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { Check, Ban, CheckCircle2 } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { ProfileReport } from '../../types';

const REASON_LABELS: Record<string, string> = {
  fake_info: 'Fake / misleading information',
  inappropriate_content: 'Inappropriate content',
  scam: 'Scam / financial request',
  already_married: 'Already married',
};

export const ReportsTab: React.FC = () => {
  const { firebaseUser } = useAuth();
  const [reports, setReports] = useState<ProfileReport[]>([]);
  const [filter, setFilter] = useState<'open' | 'all'>('open');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setReports(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProfileReport, 'id'>) }))
        );
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const visibleReports =
    filter === 'open' ? reports.filter((r) => r.status === 'open') : reports;

  const dismissReport = async (report: ProfileReport) => {
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'reports', report.id), {
        status: 'dismissed',
        resolvedAt: new Date().toISOString(),
        resolvedBy: firebaseUser?.email || firebaseUser?.uid || 'staff',
      });
      setFeedback({ type: 'ok', text: `Report for ${report.profileCode} dismissed.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Action failed.',
      });
    }
  };

  const suspendReportedUser = async (report: ProfileReport) => {
    setFeedback(null);
    try {
      const nowIso = new Date().toISOString();
      if (report.targetUid && !report.targetUid.startsWith('showcase-')) {
        await updateDoc(doc(db, 'users', report.targetUid), {
          suspended: true,
          updatedAt: nowIso,
        });
        await updateDoc(doc(db, 'profiles', report.targetUid), {
          isPaused: true,
          updatedAt: nowIso,
        }).catch(() => {});
      }

      await updateDoc(doc(db, 'reports', report.id), {
        status: 'actioned',
        resolvedAt: nowIso,
        resolvedBy: firebaseUser?.email || firebaseUser?.uid || 'staff',
      });

      setFeedback({
        type: 'ok',
        text: `Suspended account ${report.profileCode} and hid their profile from public listings.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Suspension failed.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            Profile Safety Reports
          </h2>
          <p className="mt-1 text-xs text-[#5E554E]">
            Review member-submitted safety flags. Dismiss false reports or suspend accounts with one click.
          </p>
        </div>

        <div className="inline-flex border border-[#E6DFD3] bg-white p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setFilter('open')}
            className={`px-3 py-1.5 font-medium ${
              filter === 'open' ? 'bg-[#6B1D2F] text-white' : 'text-[#5E554E]'
            }`}
          >
            Open ({reports.filter((r) => r.status === 'open').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 font-medium ${
              filter === 'all' ? 'bg-[#6B1D2F] text-white' : 'text-[#5E554E]'
            }`}
          >
            All ({reports.length})
          </button>
        </div>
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

      <div className="border border-[#E6DFD3] bg-white">
        {visibleReports.length === 0 ? (
          <p className="px-6 py-12 text-center text-xs text-[#8A7F76]">
            No {filter === 'open' ? 'open ' : ''}reports to review.
          </p>
        ) : (
          <div className="divide-y divide-[#E6DFD3]">
            {visibleReports.map((rep) => (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="font-mono font-semibold text-[#1F1A17]">
                      {rep.profileCode}
                    </span>
                    <span className="text-[#B89352]">·</span>
                    <span className="font-medium text-[#6B1D2F]">
                      {REASON_LABELS[rep.reason] || rep.reason}
                    </span>
                    <span className="text-[#8A7F76]">
                      · {new Date(rep.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`font-medium ${
                        rep.status === 'open'
                          ? 'text-[#D97706]'
                          : rep.status === 'actioned'
                            ? 'text-[#DC2626]'
                            : 'text-[#8A7F76]'
                      }`}
                    >
                      ({rep.status})
                    </span>
                  </div>

                  {rep.details && (
                    <p className="text-xs leading-relaxed text-[#5E554E]">{rep.details}</p>
                  )}

                  <p className="text-[11px] text-[#8A7F76]">
                    Reported by: {rep.reporterProfileCode || rep.reporterUid}
                  </p>
                </div>

                {rep.status === 'open' && (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => dismissReport(rep)}
                      className="inline-flex h-9 items-center gap-1.5 border border-[#E6DFD3] bg-[#FAF7F2] px-3 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Dismiss</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => suspendReportedUser(rep)}
                      className="inline-flex h-9 items-center gap-1.5 bg-[#6B1D2F] px-3 text-xs font-medium text-white hover:bg-[#541524]"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>Suspend Account</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
