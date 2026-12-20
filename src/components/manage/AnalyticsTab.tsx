import React, { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Plus, Trash2, Check } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { AdPlatform, ExpenseRecord, PaymentRecord, UserRecord } from '../../types';

interface AnalyticsTabProps {
  users: UserRecord[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ users }) => {
  const { firebaseUser } = useAuth();

  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);

  // Log Ad Spend form state
  const [adPlatform, setAdPlatform] = useState<AdPlatform>('meta');
  const [adAmount, setAdAmount] = useState('');
  const [adDate, setAdDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [adNote, setAdNote] = useState('');
  const [savingExpense, setSavingExpense] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const payQ = query(collection(db, 'payments'), orderBy('createdAt', 'desc'));
    const expQ = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'));

    const unsubPay = onSnapshot(
      payQ,
      (snap) => {
        setPayments(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
        );
      },
      () => {}
    );

    const unsubExp = onSnapshot(
      expQ,
      (snap) => {
        setExpenses(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ExpenseRecord, 'id'>) }))
        );
      },
      () => {}
    );

    return () => {
      unsubPay();
      unsubExp();
    };
  }, []);

  // User Acquisition KPIs
  const userMetrics = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    let registeredToday = 0;
    let activePaid = 0;
    let freeUsers = 0;

    users.forEach((u) => {
      if (u.createdAt && u.createdAt.slice(0, 10) === todayKey) {
        registeredToday += 1;
      }
      const isPaidActive =
        u.subscriptionPlanId !== 'free' &&
        u.subscriptionStatus === 'active' &&
        (!u.subscriptionExpiry || new Date(u.subscriptionExpiry).getTime() > now.getTime());
      if (isPaidActive) activePaid += 1;
      else freeUsers += 1;
    });

    return { totalUsers: users.length, registeredToday, activePaid, freeUsers };
  }, [users]);

  // Selected Month Financial KPIs
  const monthFinancials = useMemo(() => {
    const income = payments
      .filter((p) => (p.month || p.date?.slice(0, 7)) === selectedMonth)
      .reduce((acc, p) => acc + (Number(p.amountLkr) || 0), 0);

    const metaCost = expenses
      .filter(
        (e) => e.platform === 'meta' && (e.month || e.date?.slice(0, 7)) === selectedMonth
      )
      .reduce((acc, e) => acc + (Number(e.amountLkr) || 0), 0);

    const tiktokCost = expenses
      .filter(
        (e) => e.platform === 'tiktok' && (e.month || e.date?.slice(0, 7)) === selectedMonth
      )
      .reduce((acc, e) => acc + (Number(e.amountLkr) || 0), 0);

    const totalAdSpend = metaCost + tiktokCost;
    const netProfit = income - totalAdSpend;

    return { income, metaCost, tiktokCost, totalAdSpend, netProfit };
  }, [payments, expenses, selectedMonth]);

  // 6-Month Financial & User Growth Breakdown
  const sixMonthSeries = useMemo(() => {
    const now = new Date();
    const rows = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      const income = payments
        .filter((p) => (p.month || p.date?.slice(0, 7)) === monthKey)
        .reduce((acc, p) => acc + (Number(p.amountLkr) || 0), 0);

      const meta = expenses
        .filter((e) => e.platform === 'meta' && (e.month || e.date?.slice(0, 7)) === monthKey)
        .reduce((acc, e) => acc + (Number(e.amountLkr) || 0), 0);

      const tiktok = expenses
        .filter((e) => e.platform === 'tiktok' && (e.month || e.date?.slice(0, 7)) === monthKey)
        .reduce((acc, e) => acc + (Number(e.amountLkr) || 0), 0);

      const registrations = users.filter((u) => u.createdAt?.slice(0, 7) === monthKey).length;
      const upgrades = payments.filter((p) => (p.month || p.date?.slice(0, 7)) === monthKey).length;

      rows.push({
        monthKey,
        label,
        income,
        meta,
        tiktok,
        totalSpend: meta + tiktok,
        netProfit: income - (meta + tiktok),
        registrations,
        upgrades,
      });
    }
    return rows;
  }, [payments, expenses, users]);

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(adAmount);
    if (Number.isNaN(amount) || amount <= 0) {
      setFeedback({ type: 'err', text: 'Please enter a valid LKR amount greater than 0.' });
      return;
    }

    setSavingExpense(true);
    setFeedback(null);
    try {
      const month = adDate.slice(0, 7);
      await addDoc(collection(db, 'expenses'), {
        platform: adPlatform,
        amountLkr: amount,
        date: adDate,
        month,
        note: adNote.trim(),
        recordedBy: firebaseUser?.email || firebaseUser?.uid || 'staff',
        createdAt: new Date().toISOString(),
      });
      setAdAmount('');
      setAdNote('');
      setFeedback({
        type: 'ok',
        text: `Logged LKR ${amount.toLocaleString()} for ${adPlatform === 'meta' ? 'Meta Ads' : 'TikTok Ads'}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to log expense.',
      });
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'expenses', id));
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Could not delete entry.',
      });
    }
  };

  const isProfitable = monthFinancials.netProfit >= 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            Analytics, Income & Profit / Loss
          </h2>
          <p className="mt-1 text-xs text-[#5E554E]">
            Internal staff-only financial tracker comparing subscription income against Meta & TikTok ad spend.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="finance-month" className="text-[#5E554E]">
            Reporting Month:
          </label>
          <input
            id="finance-month"
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 border border-[#E6DFD3] bg-white px-2.5 font-mono text-xs tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
          />
        </div>
      </div>

      {/* Financial KPI Cards (Selected Month) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-[11px] font-medium text-[#8A7F76]">Total Monthly Income</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#1F1A17]">
            LKR {monthFinancials.income.toLocaleString()}
          </p>
        </div>

        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-[11px] font-medium text-[#8A7F76]">Meta Ads Cost</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#6B1D2F]">
            LKR {monthFinancials.metaCost.toLocaleString()}
          </p>
        </div>

        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-[11px] font-medium text-[#8A7F76]">TikTok Ads Cost</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#B89352]">
            LKR {monthFinancials.tiktokCost.toLocaleString()}
          </p>
        </div>

        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-[11px] font-medium text-[#8A7F76]">Total Ad Spend</p>
          <p className="mt-2 font-mono text-xl font-semibold tabular-nums text-[#1F1A17]">
            LKR {monthFinancials.totalAdSpend.toLocaleString()}
          </p>
        </div>

        <div
          className={`border p-4 ${
            isProfitable
              ? 'border-[#16A34A]/40 bg-[#16A34A]/[0.05]'
              : 'border-[#991B1B]/40 bg-[#991B1B]/[0.06]'
          }`}
        >
          <p className="text-[11px] font-medium text-[#5E554E]">
            {isProfitable ? 'Net Profit' : 'Net Loss'} ({selectedMonth})
          </p>
          <p
            className={`mt-2 font-mono text-xl font-bold tabular-nums ${
              isProfitable ? 'text-[#15803D]' : 'text-[#991B1B]'
            }`}
          >
            {monthFinancials.netProfit < 0 ? '-' : '+'}LKR{' '}
            {Math.abs(monthFinancials.netProfit).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Member KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-xs text-[#8A7F76]">Total Users</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1F1A17]">
            {userMetrics.totalUsers}
          </p>
        </div>
        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-xs text-[#8A7F76]">Registered Today</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#6B1D2F]">
            {userMetrics.registeredToday}
          </p>
        </div>
        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-xs text-[#8A7F76]">Active Paid Subscribers</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#15803D]">
            {userMetrics.activePaid}
          </p>
        </div>
        <div className="border border-[#E6DFD3] bg-white p-4">
          <p className="text-xs text-[#8A7F76]">Free Users</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1F1A17]">
            {userMetrics.freeUsers}
          </p>
        </div>
      </div>

      {/* Monthly Income vs Ad Spend Chart */}
      <div className="border border-[#E6DFD3] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#1F1A17]">
          Monthly Income vs. Ad Spend (LKR · Last 6 Months)
        </h3>
        <div className="mt-4 h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sixMonthSeries} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#5E554E', fontSize: 12 }}
                axisLine={{ stroke: '#E6DFD3' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#5E554E', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E6DFD3',
                  borderRadius: 0,
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="income" name="Income (LKR)" fill="#15803D" maxBarSize={32} />
              <Bar dataKey="meta" name="Meta Ads (LKR)" fill="#6B1D2F" maxBarSize={32} />
              <Bar dataKey="tiktok" name="TikTok Ads (LKR)" fill="#B89352" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 6-Month P/L Breakdown Table */}
        <div className="mt-6 overflow-x-auto border-t border-[#E6DFD3] pt-4">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E6DFD3] text-[#8A7F76]">
              <tr>
                <th className="py-2 pr-4 font-medium">Month</th>
                <th className="py-2 pr-4 text-right font-medium">Income (LKR)</th>
                <th className="py-2 pr-4 text-right font-medium">Meta Ads</th>
                <th className="py-2 pr-4 text-right font-medium">TikTok Ads</th>
                <th className="py-2 pr-4 text-right font-medium">Total Spend</th>
                <th className="py-2 text-right font-medium">Net Profit / Loss</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DFD3] font-mono tabular-nums">
              {sixMonthSeries.map((row) => (
                <tr key={row.monthKey}>
                  <td className="py-2.5 pr-4 font-sans font-medium text-[#1F1A17]">
                    {row.label}
                  </td>
                  <td className="py-2.5 pr-4 text-right text-[#1F1A17]">
                    {row.income.toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 text-right text-[#5E554E]">
                    {row.meta.toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 text-right text-[#5E554E]">
                    {row.tiktok.toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 text-right text-[#5E554E]">
                    {row.totalSpend.toLocaleString()}
                  </td>
                  <td
                    className={`py-2.5 text-right font-semibold ${
                      row.netProfit >= 0 ? 'text-[#15803D]' : 'text-[#991B1B]'
                    }`}
                  >
                    {row.netProfit < 0 ? '-' : '+'}
                    {Math.abs(row.netProfit).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ad Spend / Marketing Expense Logger */}
      <div className="border border-[#E6DFD3] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#1F1A17]">
          Log Marketing / Ad Spend (Meta & TikTok)
        </h3>
        <p className="mt-1 text-xs text-[#8A7F76]">
          Stored in Firestore <code className="font-mono">expenses</code> for monthly Profit/Loss calculations.
        </p>

        {feedback && (
          <div
            className={`mt-4 flex items-center gap-2 border px-4 py-2.5 text-xs ${
              feedback.type === 'ok'
                ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
                : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
            }`}
          >
            {feedback.type === 'ok' && <Check className="h-3.5 w-3.5 text-[#6B1D2F]" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleLogExpense} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <select
            value={adPlatform}
            onChange={(e) => setAdPlatform(e.target.value as AdPlatform)}
            className="h-10 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-xs text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-3"
          >
            <option value="meta">Meta Ads (FB / Instagram)</option>
            <option value="tiktok">TikTok Ads</option>
          </select>

          <input
            type="number"
            min={1}
            required
            value={adAmount}
            onChange={(e) => setAdAmount(e.target.value)}
            placeholder="Amount (LKR)"
            className="h-10 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 font-mono text-xs tabular-nums focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-2"
          />

          <input
            type="date"
            required
            value={adDate}
            onChange={(e) => setAdDate(e.target.value)}
            className="h-10 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 font-mono text-xs tabular-nums focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-2"
          />

          <input
            type="text"
            value={adNote}
            onChange={(e) => setAdNote(e.target.value)}
            placeholder="Campaign note (optional)"
            className="h-10 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-xs focus:border-[#6B1D2F] focus:bg-white focus:outline-none sm:col-span-3"
          />

          <button
            type="submit"
            disabled={savingExpense}
            className="inline-flex h-10 items-center justify-center gap-1.5 bg-[#6B1D2F] px-4 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60 sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Cost</span>
          </button>
        </form>

        {/* Recent Ad Expenses Table */}
        {expenses.length > 0 && (
          <div className="mt-6 overflow-x-auto border-t border-[#E6DFD3] pt-4">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD3] text-[#8A7F76]">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Platform</th>
                  <th className="py-2 pr-4 font-medium">Note</th>
                  <th className="py-2 pr-4 text-right font-medium">Amount (LKR)</th>
                  <th className="py-2 text-right font-medium">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {expenses.slice(0, 15).map((exp) => (
                  <tr key={exp.id}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#5E554E]">
                      {exp.date}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-[#1F1A17]">
                      {exp.platform === 'meta' ? 'Meta Ads' : 'TikTok Ads'}
                    </td>
                    <td className="py-2.5 pr-4 text-[#5E554E]">{exp.note || '—'}</td>
                    <td className="py-2.5 pr-4 text-right font-mono font-medium tabular-nums text-[#1F1A17]">
                      {exp.amountLkr.toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp.id)}
                        aria-label="Delete expense"
                        className="text-[#8A7F76] hover:text-[#6B1D2F]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent Recorded Income Ledger */}
      <div className="border border-[#E6DFD3] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#1F1A17]">
          Recorded Subscription & Boost Payments ({payments.length})
        </h3>
        {payments.length === 0 ? (
          <p className="mt-3 text-xs text-[#8A7F76]">
            Payments are automatically logged here whenever an Admin or Manager activates a paid plan or Boost in User Management.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD3] text-[#8A7F76]">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Profile ID</th>
                  <th className="py-2 pr-4 font-medium">Package / Add-on</th>
                  <th className="py-2 pr-4 font-medium">Recorded By</th>
                  <th className="py-2 text-right font-medium">Amount (LKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {payments.slice(0, 15).map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#5E554E]">
                      {p.date}
                    </td>
                    <td className="py-2.5 pr-4 font-mono font-medium text-[#1F1A17]">
                      {p.profileCode}
                    </td>
                    <td className="py-2.5 pr-4 text-[#1F1A17]">{p.packageName}</td>
                    <td className="py-2.5 pr-4 text-[#8A7F76]">{p.recordedBy}</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-[#15803D]">
                      +{p.amountLkr.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
