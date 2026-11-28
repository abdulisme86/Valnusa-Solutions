import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Lock, Plus, RefreshCw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import {
  addInternalRosterMember,
  createInternalBrief,
  deleteInternalBrief,
  fetchInternalBriefs,
  fetchInternalRoster,
  makeSafeId,
  removeInternalRosterMember,
} from '../lib/firebase';
import {
  INDUSTRY_VERTICALS,
  type AccessTier,
  type InternalBrief,
  type InternalBriefCategory,
} from '../types/vtba';

interface InternalWorkspaceProps {
  isAuthenticated: boolean;
  uid: string | null;
  userEmail: string | null;
  accessTier: AccessTier;
  isAdmin: boolean;
  onSignIn: () => void;
  onReverifyTier: () => Promise<void>;
  onLaunchInternalAdvisory: (brief: InternalBrief) => void;
}

const BRIEF_CATEGORIES: { id: InternalBriefCategory; label: string }[] = [
  { id: 'market_intelligence', label: 'Market Intelligence' },
  { id: 'account_research', label: 'Account Research' },
  { id: 'proposal_prep', label: 'Proposal Preparation' },
  { id: 'competitive_intel', label: 'Competitive Intelligence' },
  { id: 'partnership_strategy', label: 'Partnership Strategy' },
];

export const InternalWorkspace: React.FC<InternalWorkspaceProps> = ({
  isAuthenticated,
  uid,
  userEmail,
  accessTier,
  isAdmin,
  onSignIn,
  onReverifyTier,
  onLaunchInternalAdvisory,
}) => {
  const [briefs, setBriefs] = useState<InternalBrief[]>([]);
  const [roster, setRoster] = useState<{ uid: string; label: string; grantedBy: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<InternalBriefCategory | 'all'>('all');

  const [showNewForm, setShowNewForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<InternalBriefCategory>('market_intelligence');
  const [targetIndustry, setTargetIndustry] = useState<string>(INDUSTRY_VERTICALS[0]);
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [newRosterUid, setNewRosterUid] = useState('');
  const [newRosterLabel, setNewRosterLabel] = useState('');
  const [rosterError, setRosterError] = useState<string | null>(null);

  const isInternalAuthorized = accessTier === 'internal_verified';

  useEffect(() => {
    if (!isInternalAuthorized) {
      setBriefs([]);
      setRoster([]);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const fetchedBriefs = await fetchInternalBriefs();
        if (!cancelled) setBriefs(fetchedBriefs);
        if (isAdmin) {
          const fetchedRoster = await fetchInternalRoster();
          if (!cancelled) setRoster(fetchedRoster);
        }
      } catch (err) {
        console.error('Failed to load internal workspace:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [isInternalAuthorized, isAdmin]);

  if (!isInternalAuthorized) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 space-y-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Internal VALNUSA Business Support
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Access to internal market intelligence, account research, technical-commercial
                proposal preparation, competitive intelligence, and partnership planning requires
                backend-verified VALNUSA internal authorization.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAuthenticated
                  ? `Signed in as ${userEmail || 'external account'} · Current verified tier: External Advisory Boundary.`
                  : 'You are currently operating in unauthenticated External Advisory mode.'}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={onSignIn}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0c3d68] transition-colors"
              >
                Sign In with VALNUSA Account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void onReverifyTier()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Re-verify Backend Authorization
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const handleCreateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      const briefId = makeSafeId('brief');
      await createInternalBrief({
        briefId,
        authorId: uid,
        title: title.trim(),
        category,
        targetIndustry,
        content: content.trim(),
      });
      const updated = await fetchInternalBriefs();
      setBriefs(updated);
      setTitle('');
      setContent('');
      setShowNewForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBrief = async (briefId: string) => {
    await deleteInternalBrief(briefId);
    setBriefs((prev) => prev.filter((b) => b.id !== briefId));
  };

  const handleAddRoster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !newRosterUid.trim() || !newRosterLabel.trim()) return;
    setRosterError(null);
    try {
      await addInternalRosterMember({
        targetUid: newRosterUid.trim(),
        label: newRosterLabel.trim(),
        grantedByUid: uid,
      });
      const updated = await fetchInternalRoster();
      setRoster(updated);
      setNewRosterUid('');
      setNewRosterLabel('');
    } catch (err) {
      setRosterError(err instanceof Error ? err.message : 'Unable to add roster entry.');
    }
  };

  const handleRemoveRoster = async (targetUid: string) => {
    await removeInternalRosterMember(targetUid);
    setRoster((prev) => prev.filter((r) => r.uid !== targetUid));
  };

  const visibleBriefs =
    categoryFilter === 'all' ? briefs : briefs.filter((b) => b.category === categoryFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            Backend Verified Internal VALNUSA Access · {userEmail}
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Internal Business Intelligence &amp; Proposal Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Confidential repository for market intelligence, account strategy, competitive
            positioning, and technical-commercial proposals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0c3d68] transition-colors self-start whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          New Internal Brief
        </button>
      </div>

      {/* Create Brief Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreateBrief}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Brief Title
              </label>
              <input
                type="text"
                required
                maxLength={180}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Kalimantan Mining Slurry Pump Opportunity"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InternalBriefCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {BRIEF_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Target Industry
              </label>
              <select
                value={targetIndustry}
                onChange={(e) => setTargetIndustry(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {INDUSTRY_VERTICALS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Strategic Context, Account Notes, or Proposal Scope
            </label>
            <textarea
              rows={4}
              required
              maxLength={60000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Document customer requirements, competitor landscape, commercial positioning, or technical scope..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0c3d68] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Internal Brief'}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            categoryFilter === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          All Briefs
        </button>
        {BRIEF_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryFilter(c.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              categoryFilter === c.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Briefs List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : visibleBriefs.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-600 dark:text-slate-400">
          No internal briefs saved in this category yet. Create a brief to collaborate on account
          research, proposals, or market intelligence.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleBriefs.map((brief) => {
            const catLabel =
              BRIEF_CATEGORIES.find((c) => c.id === brief.category)?.label || brief.category;
            return (
              <div
                key={brief.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {catLabel} · {brief.targetIndustry}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                    {brief.title}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {brief.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLaunchInternalAdvisory(brief)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] dark:text-sky-400 hover:underline"
                  >
                    Launch Internal Advisory
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteBrief(brief.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                    aria-label={`Delete ${brief.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Admin-only Internal Authorization Roster */}
      {isAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Admin · Internal Authorization Roster
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Manage Firestore internal roster UIDs for VALNUSA staff accounts. Backend API token
              verification also recognizes authorized VALNUSA corporate emails.
            </p>
          </div>

          <form onSubmit={handleAddRoster} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <input
              type="text"
              value={newRosterUid}
              onChange={(e) => setNewRosterUid(e.target.value)}
              placeholder="Firebase User UID"
              className="sm:col-span-5 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <input
              type="text"
              value={newRosterLabel}
              onChange={(e) => setNewRosterLabel(e.target.value)}
              placeholder="Staff Name / Role (e.g., Lead Reliability Engineer)"
              className="sm:col-span-5 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Authorize
            </button>
          </form>

          {rosterError && (
            <div className="text-xs text-red-600 dark:text-red-400">{rosterError}</div>
          )}

          {roster.length > 0 && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
              {roster.map((entry) => (
                <div key={entry.uid} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {entry.label}
                    </span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="font-mono text-slate-500">{entry.uid}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveRoster(entry.uid)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
