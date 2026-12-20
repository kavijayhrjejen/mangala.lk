import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import { UserPlus, Trash2, Check } from 'lucide-react';
import { db } from '../../lib/firebase';
import { ManagerInvite, UserRecord } from '../../types';

interface ManagerAccountsTabProps {
  users: UserRecord[];
}

export const ManagerAccountsTab: React.FC<ManagerAccountsTabProps> = ({ users }) => {
  const [invites, setInvites] = useState<ManagerInvite[]>([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'managerInvites'),
      (snap) => {
        setInvites(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ManagerInvite, 'id'>),
          }))
        );
      },
      () => {}
    );
    return () => unsub();
  }, []);

  const activeManagers = users.filter((u) => u.role === 'manager');

  const handleAddManager = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedback({ type: 'err', text: 'Please enter a valid Google email address.' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'managerInvites'), {
        email: cleanEmail,
        name: name.trim() || cleanEmail.split('@')[0],
        active: true,
        createdAt: new Date().toISOString(),
      });

      // If this user already exists in `users`, immediately promote them to manager
      const existingUser = users.find((u) => u.email?.toLowerCase() === cleanEmail);
      if (existingUser && existingUser.role !== 'admin') {
        await updateDoc(doc(db, 'users', existingUser.uid), {
          role: 'manager',
          suspended: false,
          updatedAt: new Date().toISOString(),
        });
      }

      setEmail('');
      setName('');
      setFeedback({
        type: 'ok',
        text: `Manager authorization saved for ${cleanEmail}. They will access User Management at /manage upon signing in.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to add manager.',
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleManagerStatus = async (user: UserRecord) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        suspended: !user.suspended,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to update manager.',
      });
    }
  };

  const revokeManagerRole = async (user: UserRecord) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        role: 'user',
        updatedAt: new Date().toISOString(),
      });
      setFeedback({ type: 'ok', text: `Revoked manager access for ${user.displayName}.` });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Could not revoke role.',
      });
    }
  };

  const toggleInvite = async (invite: ManagerInvite) => {
    await updateDoc(doc(db, 'managerInvites', invite.id), { active: !invite.active });
  };

  const deleteInvite = async (inviteId: string) => {
    await deleteDoc(doc(db, 'managerInvites', inviteId));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
          Manager Accounts
        </h2>
        <p className="mt-1 text-xs text-[#5E554E]">
          Managers can only access User Management to verify WhatsApp bank slips and activate member packages.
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

      {/* Add Manager Form */}
      <form
        onSubmit={handleAddManager}
        className="border border-[#E6DFD3] bg-white p-5"
      >
        <h3 className="text-sm font-semibold text-[#1F1A17]">Authorize New Manager</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Staff Name (e.g. Dilshan)"
            className="h-11 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-4"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Google Email Address"
            className="h-11 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-5"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center justify-center gap-2 bg-[#6B1D2F] px-4 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60 sm:col-span-3"
          >
            <UserPlus className="h-4 w-4" />
            <span>Add Manager</span>
          </button>
        </div>
      </form>

      {/* Active Manager Accounts Table */}
      <div className="border border-[#E6DFD3] bg-white">
        <div className="border-b border-[#E6DFD3] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#1F1A17]">
            Active Manager Accounts ({activeManagers.length})
          </h3>
        </div>
        {activeManagers.length === 0 ? (
          <p className="px-5 py-8 text-xs text-[#8A7F76]">
            No registered manager accounts yet. Authorize an email above and have them sign in with Google.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD3] bg-[#FAF7F2] text-[#8A7F76]">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email / Phone</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {activeManagers.map((mgr) => (
                  <tr key={mgr.uid} className="hover:bg-[#FAF7F2]/50">
                    <td className="px-5 py-3.5 font-medium text-[#1F1A17]">{mgr.displayName}</td>
                    <td className="px-5 py-3.5 text-[#5E554E]">{mgr.email || mgr.phone}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={
                          mgr.suspended ? 'font-medium text-[#6B1D2F]' : 'font-medium text-[#16A34A]'
                        }
                      >
                        {mgr.suspended ? 'Disabled' : 'Active'}
                      </span>
                    </td>
                    <td className="space-x-3 px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleManagerStatus(mgr)}
                        className="font-medium text-[#1F1A17] hover:text-[#6B1D2F] hover:underline"
                      >
                        {mgr.suspended ? 'Enable' : 'Disable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => revokeManagerRole(mgr)}
                        className="font-medium text-[#6B1D2F] hover:underline"
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pre-Authorized Manager Invites */}
      {invites.length > 0 && (
        <div className="border border-[#E6DFD3] bg-white">
          <div className="border-b border-[#E6DFD3] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#1F1A17]">
              Authorized Manager Emails ({invites.length})
            </h3>
          </div>
          <div className="divide-y divide-[#E6DFD3]">
            {invites.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-xs"
              >
                <div>
                  <p className="font-medium text-[#1F1A17]">{inv.name}</p>
                  <p className="text-[#5E554E]">{inv.email}</p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => toggleInvite(inv)}
                    className={`font-medium ${inv.active ? 'text-[#16A34A]' : 'text-[#8A7F76]'}`}
                  >
                    {inv.active ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteInvite(inv.id)}
                    aria-label="Delete invite"
                    className="text-[#8A7F76] hover:text-[#6B1D2F]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
