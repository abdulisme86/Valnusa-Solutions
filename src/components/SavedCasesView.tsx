import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Trash2 } from 'lucide-react';
import { ASSESSMENT_TYPE_LABELS, type AdvisorySession, type EngineeringAssessment } from '../types/vtba';

interface SavedCasesViewProps {
  isAuthenticated: boolean;
  isLoading: boolean;
  sessions: AdvisorySession[];
  assessments: EngineeringAssessment[];
  onSignIn: () => void;
  onOpenSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => Promise<void>;
  onAnalyzeAssessment: (assessment: EngineeringAssessment) => void;
  onDeleteAssessment: (assessmentId: string) => Promise<void>;
  onStartNewConsultation: () => void;
}

export const SavedCasesView: React.FC<SavedCasesViewProps> = ({
  isAuthenticated,
  isLoading,
  sessions,
  assessments,
  onSignIn,
  onOpenSession,
  onDeleteSession,
  onAnalyzeAssessment,
  onDeleteAssessment,
  onStartNewConsultation,
}) => {
  const [filter, setFilter] = useState<'all' | 'sessions' | 'assessments'>('all');
  const [search, setSearch] = useState('');

  const normalizedSearch = search.trim().toLowerCase();

  const filteredSessions = useMemo(
    () =>
      sessions.filter(
        (s) =>
          !normalizedSearch ||
          s.title.toLowerCase().includes(normalizedSearch) ||
          s.industry.toLowerCase().includes(normalizedSearch)
      ),
    [sessions, normalizedSearch]
  );

  const filteredAssessments = useMemo(
    () =>
      assessments.filter(
        (a) =>
          !normalizedSearch ||
          a.title.toLowerCase().includes(normalizedSearch) ||
          a.industry.toLowerCase().includes(normalizedSearch)
      ),
    [assessments, normalizedSearch]
  );

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-16">
        <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-8 text-center">
          <h1 className="font-display text-xl font-bold text-[#101E3A] dark:text-slate-100">
            My Consultations &amp; Saved Assessments
          </h1>
          <p className="mt-2 text-sm text-[#526477] dark:text-slate-400 max-w-lg mx-auto">
            Sign in with your Google account to save consultation threads, multi-equipment
            engineering calculations, and CAPEX/OPEX/TCO business cases securely across sessions and
            devices.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="mt-5 px-5 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#116b8e] transition-colors"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#101E3A] dark:text-slate-100">
            My Consultations &amp; Saved Calculations
          </h1>
          <p className="mt-1 text-sm text-[#526477] dark:text-slate-400">
            Review past consultations and persisted engineering or financial models.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title or industry..."
              className="pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 w-56 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {[
              { id: 'all' as const, label: 'All Records' },
              { id: 'sessions' as const, label: 'Consultations' },
              { id: 'assessments' as const, label: 'Calculations' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {(filter === 'all' || filter === 'sessions') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Advisory Consultations
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredSessions.length} records
                </span>
              </div>

              {filteredSessions.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-sm text-slate-600 dark:text-slate-400">
                    No saved advisory consultations match your filter yet.
                  </div>
                  <button
                    type="button"
                    onClick={onStartNewConsultation}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 transition-colors whitespace-nowrap"
                  >
                    Start Consultation
                  </button>
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3 font-medium">Consultation Title</th>
                          <th className="px-4 py-3 font-medium">Industry</th>
                          <th className="px-4 py-3 font-medium">Mode</th>
                          <th className="px-4 py-3 font-medium text-right">Messages</th>
                          <th className="px-4 py-3 font-medium text-right">Updated</th>
                          <th className="px-4 py-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredSessions.map((sess) => (
                          <tr
                            key={sess.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 max-w-xs truncate">
                              {sess.title}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {sess.industry}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400 capitalize whitespace-nowrap">
                              {sess.mode}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {sess.messageCount}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {new Date(sess.updatedAtMs).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenSession(sess.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-[#0F4C81] dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  Open
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void onDeleteSession(sess.id)}
                                  className="p-1 text-slate-400 hover:text-red-600"
                                  aria-label={`Delete ${sess.title}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          )}

          {(filter === 'all' || filter === 'assessments') && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Saved Engineering &amp; Financial Assessments
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {filteredAssessments.length} records
                </span>
              </div>

              {filteredAssessments.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-sm text-slate-600 dark:text-slate-400">
                  No saved engineering equipment or CAPEX/ROI calculations yet. Save a calculation
                  from the Engineering &amp; ROI workbench to see it here.
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-3 font-medium">Assessment Title</th>
                          <th className="px-4 py-3 font-medium">Type</th>
                          <th className="px-4 py-3 font-medium">Industry</th>
                          <th className="px-4 py-3 font-medium">Key Result</th>
                          <th className="px-4 py-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredAssessments.map((assess) => (
                          <tr
                            key={assess.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                              {assess.title}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {ASSESSMENT_TYPE_LABELS[assess.type] || assess.type}
                            </td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                              {assess.industry}
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {assess.summaryMetric}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onAnalyzeAssessment(assess)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md text-[#0F4C81] dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                >
                                  Consult with Mr. Palapa
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void onDeleteAssessment(assess.id)}
                                  className="p-1 text-slate-400 hover:text-red-600"
                                  aria-label={`Delete ${assess.title}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
