import React, { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Download,
  Eye,
  FileCheck,
  FileText,
  Mail,
  Pencil,
  Trash2,
} from 'lucide-react';
import { fetchSessionMessages } from '../lib/firebase';
import { ValnusaBrandMark } from './ValnusaBrandMark';
import {
  INDUSTRY_VERTICALS,
  REPORT_TYPES,
  type AdvisoryMessage,
  type AdvisorySession,
  type ComposedReportDraft,
  type FormalReportRecord,
  type LanguagePreference,
} from '../types/vtba';

interface ReportStudioProps {
  isAuthenticated: boolean;
  uid: string | null;
  userEmail: string | null;
  sessions: AdvisorySession[];
  activeSessionId: string | null;
  activeMessages: AdvisoryMessage[];
  defaultIndustry: string;
  defaultLanguage: LanguagePreference;
  calculationContext: { title: string; summary: string } | null;
  savedReports: FormalReportRecord[];
  onSaveReportRecord: (params: {
    reportNumber: string;
    title: string;
    reportType: string;
    industry: string;
    clientName: string;
    version: string;
    documentStatus: string;
    executiveSummary: string;
    deliveryStatus: 'pdf_ready' | 'emailed' | 'draft';
  }) => Promise<string | null>;
  onUpdateReportStatus: (reportId: string, status: 'pdf_ready' | 'emailed' | 'draft') => Promise<void>;
  onDeleteReportRecord: (reportId: string) => Promise<void>;
  onFollowUpInConsole: (reportNumber: string, title: string, executiveSummary: string) => void;
  getIdToken: () => Promise<string | null>;
  enterpriseSelection?: {
    organizationId: string | null;
    plantId: string | null;
    assetId: string | null;
  };
}

function generateReportNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `VNS-RPT-${y}${m}${d}-${suffix}`;
}

export const ReportStudio: React.FC<ReportStudioProps> = ({
  isAuthenticated,
  uid,
  userEmail,
  sessions,
  activeSessionId,
  activeMessages,
  defaultIndustry,
  defaultLanguage,
  calculationContext,
  savedReports,
  onSaveReportRecord,
  onUpdateReportStatus,
  onDeleteReportRecord,
  onFollowUpInConsole,
  getIdToken,
  enterpriseSelection,
}) => {
  const [sourceMode, setSourceMode] = useState<'active' | 'saved' | 'custom'>(
    activeMessages.length > 0 ? 'active' : 'custom'
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string>(activeSessionId || '');
  const [customNotes, setCustomNotes] = useState('');

  const [reportType, setReportType] = useState<string>(REPORT_TYPES[0]);
  const [industry, setIndustry] = useState<string>(defaultIndustry);
  const [language, setLanguage] = useState<LanguagePreference>(defaultLanguage);
  const [clientName, setClientName] = useState('Industrial Facility Client');
  const [reportNumber, setReportNumber] = useState<string>(() => generateReportNumber());
  const [version, setVersion] = useState('1.0');
  const [documentStatus, setDocumentStatus] = useState(
    'Preliminary Advisory Draft — For Engineering Review'
  );

  const [composing, setComposing] = useState(false);
  const [draft, setDraft] = useState<ComposedReportDraft | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'edit'>('preview');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [renderingPdf, setRenderingPdf] = useState(false);
  const [renderedPdf, setRenderedPdf] = useState<{
    fileName: string;
    pageCount: number;
    sizeBytes: number;
    pdfBase64: string;
  } | null>(null);
  const [savedReportDocId, setSavedReportDocId] = useState<string | null>(null);

  const [recipientEmail, setRecipientEmail] = useState(userEmail || '');
  const [emailing, setEmailing] = useState(false);
  const [deliveryFeedback, setDeliveryFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);
  const [smtpStatus, setSmtpStatus] = useState<{
    configured: boolean;
    host: string;
    port: number;
    from: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/reports/email-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.host === 'string') {
          setSmtpStatus({
            configured: Boolean(data.configured),
            host: data.host,
            port: Number(data.port || 587),
            from: String(data.from || ''),
          });
        }
      })
      .catch(() => {
        // Ignore non-blocking status lookup failure
      });
    return () => {
      active = false;
    };
  }, []);

  const activeTranscript = useMemo(
    () =>
      activeMessages
        .map((m) => `${m.role === 'user' ? 'CLIENT/ENGINEER' : 'VALNUSA ADVISOR'}: ${m.content}`)
        .join('\n\n'),
    [activeMessages]
  );

  const handleComposeReport = async () => {
    setErrorMsg(null);
    setRenderedPdf(null);
    setDeliveryFeedback(null);
    setSavedReportDocId(null);

    let transcript = '';
    if (sourceMode === 'active') {
      transcript = activeTranscript;
    } else if (sourceMode === 'saved' && selectedSessionId && uid) {
      try {
        const msgs = await fetchSessionMessages(selectedSessionId, uid);
        transcript = msgs
          .map((m) => `${m.role === 'user' ? 'CLIENT/ENGINEER' : 'VALNUSA ADVISOR'}: ${m.content}`)
          .join('\n\n');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load saved consultation.');
        return;
      }
    } else {
      transcript = customNotes.trim();
    }

    if (!transcript) {
      setErrorMsg(
        'No consultation transcript found. Select an active/saved consultation or enter technical notes.'
      );
      return;
    }

    setComposing(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = await getIdToken();
      if (token) headers.Authorization = `Bearer ${token}`;

      const resp = await fetch('/api/reports/compose', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          reportType,
          industry,
          clientName,
          language,
          transcript,
          calculationContext: calculationContext?.summary || undefined,
          organizationId: enterpriseSelection?.organizationId || undefined,
          plantId: enterpriseSelection?.plantId || undefined,
          assetId: enterpriseSelection?.assetId || undefined,
        }),
      });

      const payload = (await resp.json()) as {
        ok?: boolean;
        report?: ComposedReportDraft;
        error?: string;
      };
      if (!resp.ok || !payload.report) {
        throw new Error(payload.error || 'Failed to compose structured report.');
      }

      setDraft(payload.report);
      setViewMode('preview');
      setReportNumber(generateReportNumber());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to compose report.');
    } finally {
      setComposing(false);
    }
  };

  const handleRenderPdf = async () => {
    if (!draft) return;
    setErrorMsg(null);
    setDeliveryFeedback(null);
    setRenderingPdf(true);

    try {
      const resp = await fetch('/api/reports/render-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportNumber,
          title: draft.title,
          reportType,
          industry,
          clientName,
          issueDate: new Date().toISOString().slice(0, 10),
          version,
          documentStatus,
          executiveSummary: draft.executiveSummary,
          missingInformation: draft.missingInformation,
          sections: draft.sections,
          disclaimer: draft.disclaimer,
        }),
      });

      const payload = (await resp.json()) as {
        ok?: boolean;
        fileName?: string;
        pageCount?: number;
        sizeBytes?: number;
        pdfBase64?: string;
        error?: string;
      };

      if (!resp.ok || !payload.ok || !payload.pdfBase64 || !payload.fileName) {
        throw new Error(payload.error || 'PDF rendering failed.');
      }

      setRenderedPdf({
        fileName: payload.fileName,
        pageCount: payload.pageCount || 1,
        sizeBytes: payload.sizeBytes || 0,
        pdfBase64: payload.pdfBase64,
      });

      if (isAuthenticated) {
        const docId = await onSaveReportRecord({
          reportNumber,
          title: draft.title,
          reportType,
          industry,
          clientName,
          version,
          documentStatus,
          executiveSummary: draft.executiveSummary,
          deliveryStatus: 'pdf_ready',
        });
        if (docId) setSavedReportDocId(docId);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to render PDF.');
    } finally {
      setRenderingPdf(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!renderedPdf) return;
    const binary = atob(renderedPdf.pdfBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = renderedPdf.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renderedPdf || !draft) return;
    setEmailing(true);
    setDeliveryFeedback(null);

    try {
      const resp = await fetch('/api/reports/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          reportNumber,
          title: draft.title,
          fileName: renderedPdf.fileName,
          pdfBase64: renderedPdf.pdfBase64,
          executiveSummary: draft.executiveSummary,
        }),
      });

      const data = (await resp.json()) as {
        delivered?: boolean;
        status?: string;
        recipient?: string;
        messageId?: string;
        error?: string;
      };

      if (data.delivered) {
        setDeliveryFeedback({
          ok: true,
          message: `Confirmed: Report ${reportNumber} sent to ${data.recipient} (Message ID: ${data.messageId || 'confirmed'}).`,
        });
        if (savedReportDocId) {
          await onUpdateReportStatus(savedReportDocId, 'emailed');
        }
      } else {
        setDeliveryFeedback({
          ok: false,
          message: data.error || 'Email delivery could not be completed.',
        });
      }
    } catch (err) {
      setDeliveryFeedback({
        ok: false,
        message: err instanceof Error ? err.message : 'Email delivery request failed.',
      });
    } finally {
      setEmailing(false);
    }
  };

  const handleCopyWhatsappSummary = async () => {
    if (!draft) return;
    const lines = [
      `*VALNUSA TECHNICAL BUSINESS ADVISOR*`,
      `${reportType} · ${reportNumber}`,
      `*Title:* ${draft.title}`,
      `*Client / Facility:* ${clientName} (${industry})`,
      `*Status:* ${documentStatus}`,
      ``,
      `*Executive Summary:*`,
      draft.executiveSummary,
      ``,
      ...(draft.missingInformation.length > 0
        ? [`*Verification / Missing Data Needed:*`, ...draft.missingInformation.map((m) => `- ${m}`), ``]
        : []),
      `Note: Preliminary AI advisory report — verify with qualified engineering personnel before execution.`,
      `VALNUSA · Powered by Excellence`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedWhatsapp(true);
      setTimeout(() => setCopiedWhatsapp(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
        <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
          VALNUSA · Formal Engineering &amp; Business Report Studio
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#101E3A] dark:text-slate-100">
          My Reports &amp; PDF Studio
        </h1>
        <p className="mt-1 text-sm text-[#526477] dark:text-slate-400">
          Compose structured reports from consultations, render branded VALNUSA PDFs, and manage
          verified email delivery.
        </p>
      </div>

      {/* Step 1: Source & Document Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            1. Consultation Source &amp; Metadata
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Source Material
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {[
                { id: 'active' as const, label: `Active (${activeMessages.length})` },
                { id: 'saved' as const, label: `Saved (${sessions.length})` },
                { id: 'custom' as const, label: 'Notes' },
              ].map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => setSourceMode(src.id)}
                  className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                    sourceMode === src.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {src.label}
                </button>
              ))}
            </div>
          </div>

          {sourceMode === 'saved' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Select Saved Consultation
              </label>
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="">Select a consultation...</option>
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.industry})
                  </option>
                ))}
              </select>
            </div>
          )}

          {sourceMode === 'custom' && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Technical or Business Advisory Notes
              </label>
              <textarea
                rows={4}
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Paste consultation summary, field observations, or financial case parameters..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {REPORT_TYPES.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Client / Facility
              </label>
              <input
                type="text"
                maxLength={120}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Industry Vertical
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                {INDUSTRY_VERTICALS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Report Number
              </label>
              <input
                type="text"
                maxLength={64}
                value={reportNumber}
                onChange={(e) => setReportNumber(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Version
              </label>
              <input
                type="text"
                maxLength={24}
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Report Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguagePreference)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              >
                <option value="auto">Auto (Match Thread)</option>
                <option value="id">Indonesian</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Document Status
              </label>
              <input
                type="text"
                maxLength={80}
                value={documentStatus}
                onChange={(e) => setDocumentStatus(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleComposeReport()}
            disabled={composing}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#0F4C81] text-white hover:bg-[#0c3d68] disabled:opacity-50 transition-colors"
          >
            <FileText className="w-4 h-4" />
            {composing ? 'Composing Report Content...' : 'Compose Structured Report'}
          </button>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Step 2 & 3: Structured Review, PDF Rendering & Delivery */}
        <div className="lg:col-span-7 space-y-5">
          {!draft ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Ready to Assemble Your Formal VALNUSA Report
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Select a consultation thread or enter technical notes on the left, choose one of the
                8 report formats, and compose the grounded report draft before rendering the branded
                Navy &amp; Cyan PDF.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* White Clean International Standard Report Preview & Editor */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setViewMode('preview')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        viewMode === 'preview'
                          ? 'bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Document View
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('edit')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                        viewMode === 'edit'
                          ? 'bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Draft
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleRenderPdf()}
                    disabled={renderingPdf}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] disabled:opacity-50 transition-colors whitespace-nowrap"
                  >
                    <FileCheck className="w-4 h-4 text-[#38BDF8]" />
                    {renderingPdf ? 'Rendering PDF...' : 'Render Branded PDF'}
                  </button>
                </div>

                {viewMode === 'preview' ? (
                  /* White Clean International Standard Sheet (intentionally crisp white paper) */
                  <article className="bg-white text-slate-900 border border-slate-200 rounded-lg p-6 sm:p-9 space-y-7 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                    {/* Letterhead */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                      <ValnusaBrandMark variant="header" compact />
                      <div className="border border-slate-200 rounded-md px-3.5 py-2 bg-slate-50/70 text-[11px] font-mono tabular-nums space-y-0.5 text-slate-700 min-w-[210px]">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-slate-500 font-semibold">DOC NO.</span>
                          <span className="text-[#101E3A] font-semibold">{reportNumber}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-slate-500 font-semibold">REV / DATE</span>
                          <span>
                            v{version} · {new Date().toISOString().slice(0, 10)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Title Block */}
                    <div className="space-y-2 pb-4 border-b border-slate-200">
                      <div className="text-xs font-semibold tracking-wider text-[#1686C8] uppercase">
                        {reportType}
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#101E3A] leading-snug">
                        {draft.title}
                      </h3>
                      <div className="text-xs text-slate-500">
                        {clientName} · {industry} · {documentStatus}
                      </div>
                    </div>

                    {/* ISO-Style Document Control Metadata Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse border border-slate-200">
                        <tbody>
                          <tr className="border-b border-slate-200">
                            <th className="w-44 text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Report Number
                            </th>
                            <td className="px-3 py-2 font-mono text-slate-900 border-r border-slate-200">
                              {reportNumber}
                            </td>
                            <th className="w-36 text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Revision
                            </th>
                            <td className="px-3 py-2 font-mono text-slate-900">v{version}</td>
                          </tr>
                          <tr className="border-b border-slate-200">
                            <th className="text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Client / Facility
                            </th>
                            <td className="px-3 py-2 text-slate-900 border-r border-slate-200">
                              {clientName}
                            </td>
                            <th className="text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Industry Sector
                            </th>
                            <td className="px-3 py-2 text-slate-900">{industry}</td>
                          </tr>
                          <tr>
                            <th className="text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Document Status
                            </th>
                            <td className="px-3 py-2 text-slate-900 border-r border-slate-200">
                              {documentStatus}
                            </td>
                            <th className="text-left px-3 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200">
                              Prepared By
                            </th>
                            <td className="px-3 py-2 text-slate-900">
                              VALNUSA Engineering Advisory
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Executive Summary */}
                    <section className="space-y-2">
                      <h4 className="font-display text-sm font-bold text-[#101E3A] pb-1.5 border-b border-slate-200">
                        Executive Summary
                      </h4>
                      <p className="text-[13.5px] leading-relaxed text-slate-700 whitespace-pre-line">
                        {draft.executiveSummary}
                      </p>
                    </section>

                    {/* Verification & Information Gaps */}
                    {draft.missingInformation.length > 0 && (
                      <section className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <h4 className="font-display text-xs font-bold tracking-wide text-[#101E3A] uppercase">
                          Information Gaps &amp; Field Verification Requirements
                        </h4>
                        <ul className="list-disc list-outside ml-4 text-[13px] text-slate-700 space-y-1 leading-relaxed">
                          {draft.missingInformation.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </section>
                    )}

                    {/* Full Structured Engineering / Advisory Sections */}
                    <div className="space-y-6">
                      {draft.sections.map((sec, idx) => (
                        <section key={idx} className="space-y-2">
                          <h4 className="font-display text-sm font-bold text-[#101E3A] pb-1.5 border-b border-slate-200">
                            {sec.heading}
                          </h4>
                          <div className="valnusa-prose text-slate-700 text-[13.5px]">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{sec.body}</ReactMarkdown>
                          </div>
                        </section>
                      ))}
                    </div>

                    {/* Governance & Disclaimer */}
                    <section className="pt-4 border-t border-slate-200 space-y-2">
                      <h4 className="font-display text-xs font-bold tracking-wide text-[#101E3A] uppercase">
                        References, Governance &amp; Technical Disclaimer
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-600">{draft.disclaimer}</p>
                    </section>

                    {/* International Review & Sign-Off Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-md overflow-hidden text-xs">
                      <div className="p-3 bg-slate-50/60 border-b sm:border-b-0 sm:border-r border-slate-200 space-y-1">
                        <div className="font-semibold text-[#101E3A]">Prepared By</div>
                        <div className="text-slate-600">VALNUSA Advisory System</div>
                        <div className="text-slate-500 font-mono text-[11px]">
                          {new Date().toISOString().slice(0, 10)}
                        </div>
                      </div>
                      <div className="p-3 border-b sm:border-b-0 sm:border-r border-slate-200 space-y-1">
                        <div className="font-semibold text-[#101E3A]">Site Engineering Review</div>
                        <div className="text-slate-400">Name / Signature</div>
                        <div className="text-slate-400 font-mono text-[11px]">Date: ___________</div>
                      </div>
                      <div className="p-3 space-y-1">
                        <div className="font-semibold text-[#101E3A]">Client Acceptance</div>
                        <div className="text-slate-400">Name / Signature</div>
                        <div className="text-slate-400 font-mono text-[11px]">Date: ___________</div>
                      </div>
                    </div>
                  </article>
                ) : (
                  /* Editable Structured Draft Mode */
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-mono text-[#1686C8] dark:text-[#38BDF8]">
                        {reportNumber} · v{version} · {reportType}
                      </div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mt-2 mb-1">
                        Report Title
                      </label>
                      <input
                        type="text"
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-bold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-[#1686C8]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Executive Summary
                      </label>
                      <textarea
                        rows={4}
                        value={draft.executiveSummary}
                        onChange={(e) => setDraft({ ...draft, executiveSummary: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 leading-relaxed"
                      />
                    </div>

                    {draft.missingInformation.length > 0 && (
                      <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Information Gaps &amp; Field Verification Requirements
                        </div>
                        <ul className="mt-1.5 list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                          {draft.missingInformation.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-3">
                      {draft.sections.map((sec, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2"
                        >
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(e) => {
                              const updated = [...draft.sections];
                              updated[idx] = { ...sec, heading: e.target.value };
                              setDraft({ ...draft, sections: updated });
                            }}
                            className="w-full text-xs font-semibold text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none"
                          />
                          <textarea
                            rows={5}
                            value={sec.body}
                            onChange={(e) => {
                              const updated = [...draft.sections];
                              updated[idx] = { ...sec, body: e.target.value };
                              setDraft({ ...draft, sections: updated });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 leading-relaxed"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Step 3: Confirmed PDF Download, Email Delivery & WhatsApp Share */}
              {renderedPdf && (
                <div className="bg-white dark:bg-slate-900 border border-cyan-600/40 dark:border-cyan-500/40 rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        PDF Confirmed Ready · {renderedPdf.pageCount} pages ·{' '}
                        {(renderedPdf.sizeBytes / 1024).toFixed(1)} KB
                      </div>
                      <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                        {renderedPdf.fileName}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1686C8] text-white hover:bg-[#116ea6] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download PDF
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyWhatsappSummary()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        {copiedWhatsapp ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Copied for WhatsApp
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy WhatsApp Summary
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onFollowUpInConsole(reportNumber, draft.title, draft.executiveSummary)
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        Follow-Up
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Email Delivery Workflow */}
                  <form
                    onSubmit={handleSendEmail}
                    className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
                  >
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Recipient Email Address (Formal PDF Delivery)
                      </label>
                      <input
                        type="email"
                        required
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        placeholder="engineering.manager@company.com"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={emailing}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 disabled:opacity-50 whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {emailing ? 'Sending...' : 'Send via Email'}
                    </button>
                  </form>

                  {smtpStatus && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Sender: {smtpStatus.from} via {smtpStatus.host}:{smtpStatus.port} ·{' '}
                      {smtpStatus.configured
                        ? 'SMTP ready'
                        : 'Waiting for SMTP_PASS (Google App Password) in AI Studio Secrets'}
                    </div>
                  )}

                  {deliveryFeedback && (
                    <div
                      className={`p-3 rounded-lg text-xs border ${
                        deliveryFeedback.ok
                          ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300'
                          : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      {deliveryFeedback.message}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Persisted Report Register */}
      {isAuthenticated && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Generated Report Register
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {savedReports.length} reports
            </span>
          </div>

          {savedReports.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-xs text-slate-500 dark:text-slate-400">
              Rendered formal reports will be logged here with report numbers, versions, and delivery
              statuses.
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F7FA] dark:bg-slate-800/60 text-[#526477] dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Report No.</th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Client</th>
                      <th className="px-4 py-3 font-medium">Created</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {savedReports.map((rpt) => (
                      <tr key={rpt.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-mono text-[#101E3A] dark:text-slate-200 whitespace-nowrap">
                          {rpt.reportNumber}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#101E3A] dark:text-slate-100 max-w-xs truncate">
                          {rpt.title}
                        </td>
                        <td className="px-4 py-3 text-[#526477] dark:text-slate-400 whitespace-nowrap">
                          {rpt.reportType}
                        </td>
                        <td className="px-4 py-3 text-[#526477] dark:text-slate-400 whitespace-nowrap">
                          {rpt.clientName}
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums text-[#526477] dark:text-slate-400 whitespace-nowrap">
                          {rpt.createdAtMs ? new Date(rpt.createdAtMs).toLocaleDateString() : 'Today'}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {rpt.deliveryStatus === 'emailed'
                            ? 'Emailed'
                            : rpt.deliveryStatus === 'pdf_ready'
                            ? 'PDF Rendered'
                            : 'Draft'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => void onDeleteReportRecord(rpt.id)}
                            className="p-1 text-slate-400 hover:text-red-600"
                            aria-label={`Delete ${rpt.reportNumber}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
