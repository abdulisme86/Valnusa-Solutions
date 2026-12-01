import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileText,
  Layers,
  Send,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  SKID_ENGINEERING_LAYERS,
  type IndividualProduct,
  type SkidReferenceBlueprint,
} from '../data/productsCatalog';
import { INDUSTRY_VERTICALS, type ServiceModuleId, type SiteLanguage } from '../types/vtba';

export interface RfqPrefillTarget {
  itemType: 'individual' | 'system' | 'skid-stack';
  itemName: string;
  itemCode?: string;
  suggestedQuantity?: string;
  suggestedApplication?: string;
  relatedService?: ServiceModuleId;
}

interface ProductsRfqModalProps {
  siteLang: SiteLanguage;
  target: RfqPrefillTarget | null;
  onClose: () => void;
  onLaunchConsultation: (opts: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
}

export const ProductsRfqModal: React.FC<ProductsRfqModalProps> = ({
  siteLang,
  target,
  onClose,
  onLaunchConsultation,
}) => {
  const isId = siteLang === 'id';
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('1 Unit / Train');
  const [industry, setIndustry] = useState<string>(INDUSTRY_VERTICALS[0]);
  const [fluidMedium, setFluidMedium] = useState('');
  const [flowRate, setFlowRate] = useState('');
  const [operatingPressure, setOperatingPressure] = useState('');
  const [operatingTemp, setOperatingTemp] = useState('');
  const [applicationNotes, setApplicationNotes] = useState('');
  const [contactName, setContactName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    if (!target) return;
    setItemName(target.itemName);
    setQuantity(target.suggestedQuantity || (target.itemType === 'individual' ? '1 Unit' : '1 Complete Package'));
    setApplicationNotes(target.suggestedApplication || '');
    setFeedback(null);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const buildStructuredMessage = () =>
    [
      `[RFQ COMMERCIAL & TECHNICAL INQUIRY]`,
      `Offering Type: ${
        target.itemType === 'individual'
          ? 'Individual Equipment / Component'
          : target.itemType === 'skid-stack'
          ? 'Custom 4-Layer Skid Package'
          : 'Integrated System Solution'
      }`,
      `Requested Item / System: ${itemName}`,
      `Quantity / Train Scope: ${quantity}`,
      `Industry Vertical: ${industry}`,
      `Contact Phone / WhatsApp: ${phone || '-'}`,
      `--- Preliminary Operating Conditions ---`,
      `Process Fluid / Gas: ${fluidMedium || 'To be confirmed'}`,
      `Design Flow / Capacity: ${flowRate || 'To be confirmed'}`,
      `Operating / Design Pressure: ${operatingPressure || 'To be confirmed'}`,
      `Operating / Design Temperature: ${operatingTemp || 'To be confirmed'}`,
      `Application & Site Notes: ${applicationNotes || '-'}`,
    ].join('\n');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    const fullMessage = buildStructuredMessage();
    try {
      const resp = await fetch('/api/contact/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email,
          company,
          industry,
          topic: `RFQ: ${itemName}`,
          message: fullMessage,
        }),
      });
      const data = (await resp.json()) as { sent?: boolean; error?: string };
      if (data.sent) {
        setFeedback({
          ok: true,
          text: isId
            ? 'Permintaan penawaran (RFQ) telah dikirim ke tim Valnusa Solutions.'
            : 'Your Request for Quotation (RFQ) has been sent to Valnusa Solutions.',
        });
      } else {
        setFeedback({
          ok: false,
          text:
            data.error ||
            (isId
              ? 'Server email SMTP belum diaktifkan. Salin ringkasan RFQ di bawah atau kirim via Konsultasi PALAPA (Mr. Palapa).'
              : 'SMTP email delivery is awaiting server configuration. Use Copy RFQ Brief below or review in PALAPA (Mr. Palapa).'),
        });
      }
    } catch {
      setFeedback({
        ok: false,
        text: isId
          ? 'Koneksi terputus. Data formulir tetap tersimpan—Anda juga dapat menyalin ringkasan RFQ.'
          : 'Network error. Form inputs are preserved—you can also copy the RFQ brief below.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(
        `Name: ${contactName || '-'}\nCompany: ${company || '-'}\nEmail: ${email || '-'}\n\n${buildStructuredMessage()}`
      );
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-[#101E3A] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
              VALNUSA COMMERCIAL RFQ &amp; SIZING DESK
            </div>
            <h2 id="rfq-modal-title" className="font-display text-lg font-bold">
              {isId ? 'Permintaan Penawaran (Request for Quotation)' : 'Request for Quotation (RFQ)'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup formulir' : 'Close dialog'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#101E3A] dark:text-slate-200 mb-1">
                {isId ? 'Produk / Sistem yang Diminta' : 'Selected Equipment or System'}
              </label>
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101E3A] dark:text-slate-200 mb-1">
                {isId ? 'Jumlah / Kapasitas Unit' : 'Quantity / Train Scope'}
              </label>
              <input
                type="text"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 2x100% Duty/Standby"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101E3A] dark:text-slate-200 mb-1">
                {isId ? 'Sektor Industri' : 'Industry Vertical'}
              </label>
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              >
                {INDUSTRY_VERTICALS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F4F7FA] dark:bg-slate-950 p-4 space-y-3">
            <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              {isId
                ? 'Kondisi Operasi & Aplikasi Lapangan (Opsional namun Disarankan)'
                : 'Process Duty & Operating Conditions (Optional but Recommended)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={fluidMedium}
                onChange={(e) => setFluidMedium(e.target.value)}
                placeholder={isId ? 'Fluida / Gas (mis. Cooling Water, Steam)' : 'Fluid / Gas (e.g. Cooling Water, Natural Gas)'}
                className="px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
              <input
                type="text"
                value={flowRate}
                onChange={(e) => setFlowRate(e.target.value)}
                placeholder={isId ? 'Laju Alir (mis. 150 m3/jam / Nm3/jam)' : 'Flow / Capacity (e.g. 150 m3/h or Nm3/h)'}
                className="px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
              <input
                type="text"
                value={operatingPressure}
                onChange={(e) => setOperatingPressure(e.target.value)}
                placeholder={isId ? 'Tekanan Operasi / Desain (barg)' : 'Operating / Design Pressure (barg)'}
                className="px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
              <input
                type="text"
                value={operatingTemp}
                onChange={(e) => setOperatingTemp(e.target.value)}
                placeholder={isId ? 'Temperatur Operasi (°C)' : 'Operating / Design Temp (°C)'}
                className="px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <textarea
              rows={2}
              value={applicationNotes}
              onChange={(e) => setApplicationNotes(e.target.value)}
              placeholder={
                isId
                  ? 'Catatan tambahan: material khusus, area Ex, standar API/ASME, target jadwal proyek...'
                  : 'Application context, preferred metallurgy, hazardous Ex zone, or target delivery timeline...'
              }
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Nama Lengkap *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Perusahaan / Pabrik *' : 'Company / Facility *'}
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Email Bisnis *' : 'Business Email *'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Telepon / WhatsApp' : 'Phone / WhatsApp'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F4F7FA] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
              />
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-lg p-3 text-xs font-medium ${
                feedback.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="pt-3 border-t border-[#DCE4EE] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300 hover:border-[#1686C8]"
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedBrief
                  ? isId
                    ? 'Disalin'
                    : 'Copied'
                  : isId
                  ? 'Salin Ringkasan RFQ'
                  : 'Copy RFQ Brief'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchConsultation({
                    serviceId: target.relatedService || 'engineering-solutions',
                    industry,
                    promptTitle: `RFQ Spec Review: ${itemName}`,
                    promptSummary: `${buildStructuredMessage()}\n\nPlease help review missing sizing data, principal/manufacturer neutrality options, material selection, and commercial RFQ datasheet checklist.`,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#1686C8] text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8]/10"
              >
                {isId ? 'Validasi dengan Mr. Palapa' : 'Validate Spec with Mr. Palapa'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#116b8e] disabled:opacity-60 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting
                ? isId
                  ? 'Mengirim...'
                  : 'Submitting...'
                : isId
                ? 'Kirim Permintaan RFQ'
                : 'Submit RFQ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SkidBriefModalProps {
  siteLang: SiteLanguage;
  open: boolean;
  selectedProducts: IndividualProduct[];
  activeBlueprint: SkidReferenceBlueprint | null;
  onClose: () => void;
  onOpenRfq: (target: RfqPrefillTarget) => void;
  onLaunchAiReview: (briefMarkdown: string) => void;
}

export const SkidBriefModal: React.FC<SkidBriefModalProps> = ({
  siteLang,
  open,
  selectedProducts,
  activeBlueprint,
  onClose,
  onOpenRfq,
  onLaunchAiReview,
}) => {
  const isId = siteLang === 'id';
  const [dutyTitle, setDutyTitle] = useState('');
  const [designFlow, setDesignFlow] = useState('');
  const [designPressTemp, setDesignPressTemp] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDutyTitle(
      activeBlueprint
        ? activeBlueprint.name[siteLang]
        : isId
        ? `Paket Sistem Skid Terpadu (${selectedProducts.length} Peralatan)`
        : `Custom Integrated Skid Package (${selectedProducts.length} Equipment Lines)`
    );
  }, [open, activeBlueprint, selectedProducts.length, siteLang, isId]);

  if (!open) return null;

  const groupedByLayer = SKID_ENGINEERING_LAYERS.map((layer) => ({
    layer,
    items: selectedProducts.filter((p) => p.skidLayer === layer.id),
  }));

  const uniqueStandards = Array.from(
    new Set(
      selectedProducts
        .flatMap((p) => p.standards.split('·').map((s) => s.trim()))
        .filter(Boolean)
    )
  ).join(' · ');

  const briefText = [
    `# VALNUSA PRELIMINARY INTEGRATED ENGINEERING BRIEF`,
    `Package Scope: ${dutyTitle}`,
    `Blueprint Basis: ${activeBlueprint ? activeBlueprint.name[siteLang] : 'Custom 4-Layer Skid Assembly'}`,
    `Operating Envelope (Preliminary Inputs): Flow = ${designFlow || 'Pending site process datasheet'} | P/T = ${
      designPressTemp || 'Pending design pressure/temperature confirmation'
    }`,
    '',
    `## 1. System Architecture & 4-Layer Stack Overview`,
    ...groupedByLayer.map(
      ({ layer, items }) =>
        `- ${layer.code} (${layer.title[siteLang]}): ${
          items.length > 0 ? items.map((i) => i.name[siteLang]).join(', ') : 'Not selected yet'
        }`
    ),
    '',
    `## 2. Mechanical & Piping Battery-Limit Interfaces`,
    ...selectedProducts.map((p) => `- ${p.name[siteLang]}: ${p.mechanicalInterface[siteLang]}`),
    '',
    `## 3. Control, Instrumentation & Digital Integration Interfaces`,
    activeBlueprint ? `Control Philosophy: ${activeBlueprint.controlArchitecture[siteLang]}` : null,
    ...selectedProducts.map((p) => `- ${p.name[siteLang]}: ${p.controlInterface[siteLang]}`),
    '',
    `## 4. Applicable Engineering Codes & Standards`,
    uniqueStandards || 'ASME B31.3 · ASME Sec. VIII · IEC 61439 · ISA-5.1',
    '',
    `## 5. Missing Field Parameters Required Before Detailed Design / Fabrication`,
    `- Verified fluid composition, vapor pressure, viscosity, and solids concentration at min/max operating temperatures.`,
    `- Suction vessel elevation, nozzle pressures, and NPSHa / surge constraints.`,
    `- Electrical utility supply voltage, hazardous area classification (Zone / Ex), and plant DCS/SCADA protocol preference.`,
    '',
    `## 6. Recommended Preliminary Deliverables`,
    `- Preliminary P&ID, Equipment Schedule, and ISA-20 Instrument Index.`,
    `- Structural Skid GA Dimensional Footprint, Lifting Study, and FAT Matrix.`,
    '',
    `## 7. Validation Disclaimer`,
    `Preliminary Engineering Brief — Requires field measurement, fluid property confirmation, and detailed multidisciplinary engineering validation prior to procurement or skid fabrication.`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = () => {
    const blob = new Blob([briefText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VALNUSA-Engineering-Brief.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skid-brief-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl w-full max-w-4xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 z-10 bg-[#101E3A] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#38BDF8] shrink-0" />
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#38BDF8]">
                4-LAYER SKID INTEGRATION GENERATOR
              </div>
              <h2 id="skid-brief-modal-title" className="font-display text-lg font-bold">
                {isId
                  ? 'Brief Rekayasa Terintegrasi Awal (Preliminary Engineering Brief)'
                  : 'Preliminary Integrated Engineering Brief'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup' : 'Close'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Quick duty parameter customization */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F4F7FA] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Judul Paket Sistem' : 'Package / System Title'}
              </label>
              <input
                type="text"
                value={dutyTitle}
                onChange={(e) => setDutyTitle(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Target Kapasitas / Flow' : 'Target Duty Flow / Capacity'}
              </label>
              <input
                type="text"
                value={designFlow}
                onChange={(e) => setDesignFlow(e.target.value)}
                placeholder="e.g. 120 m3/h or 800 Nm3/h"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#526477] dark:text-slate-400 mb-1">
                {isId ? 'Tekanan & Suhu Desain' : 'Design Pressure & Temperature'}
              </label>
              <input
                type="text"
                value={designPressTemp}
                onChange={(e) => setDesignPressTemp(e.target.value)}
                placeholder="e.g. 10 barg @ 85 °C"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
              />
            </div>
          </div>

          {/* Structured 4-Layer Architecture Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {groupedByLayer.map(({ layer, items }) => (
              <div
                key={layer.id}
                className="border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-3.5 space-y-2 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                    {layer.code}
                  </span>
                  <span className="text-[11px] text-[#526477] dark:text-slate-400">
                    {items.length} {isId ? 'item' : 'selected'}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#101E3A] dark:text-white">
                  {layer.title[siteLang]}
                </div>
                {items.length === 0 ? (
                  <p className="text-[11px] italic text-slate-400">
                    {isId ? 'Belum ada item dipilih pada lapisan ini.' : 'No items selected in this layer.'}
                  </p>
                ) : (
                  <ul className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs text-[#526477] dark:text-slate-300">
                    {items.map((item) => (
                      <li key={item.id}>
                        <div className="font-semibold text-[#101E3A] dark:text-slate-100">
                          {item.name[siteLang]}
                        </div>
                        <div className="text-[11px] text-[#526477] dark:text-slate-400">
                          {item.mechanicalInterface[siteLang]} · {item.controlInterface[siteLang]}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Complete Textual Brief Preview */}
          <div className="rounded-lg border border-[#DCE4EE] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101E3A] dark:text-slate-200">
                <FileText className="w-4 h-4 text-[#1686C8]" />
                {isId ? 'Pratinjau Dokumen Brief (Siap Salin / Ekspor)' : 'Structured Brief Preview (Copy / Export Ready)'}
              </div>
              <span className="text-[11px] font-mono text-[#526477]">{uniqueStandards}</span>
            </div>
            <pre className="text-[11px] font-mono whitespace-pre-wrap text-[#334155] dark:text-slate-300 leading-relaxed max-h-60 overflow-y-auto">
              {briefText}
            </pre>
          </div>

          {/* Mandatory Validation Notice */}
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {isId
                ? 'Disclaimer Validasi: Brief ini adalah ringkasan integrasi teknik awal (Preliminary). Validasi lapangan atas sifat fluida, kondisi hisap/NPSHa, klasifikasi area Ex, dan perhitungan detail tetap wajib dilakukan oleh insinyur berwenang sebelum fabrikasi.'
                : 'Validation Notice: This is a preliminary engineering integration brief. On-site verification of fluid properties, suction/NPSHa limits, hazardous Ex classification, and detailed calculations by qualified engineers remain mandatory prior to procurement or fabrication.'}
            </span>
          </div>

          {/* Action Footer */}
          <div className="pt-3 border-t border-[#DCE4EE] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? (isId ? 'Tersalin' : 'Copied') : isId ? 'Salin Brief' : 'Copy Brief'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8]"
              >
                <Download className="w-3.5 h-3.5" />
                {isId ? 'Unduh .txt' : 'Download .txt'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRfq({
                    itemType: 'skid-stack',
                    itemName: dutyTitle,
                    suggestedQuantity: '1 Modular Skid Package',
                    suggestedApplication: `Flow: ${designFlow || 'TBD'} | P/T: ${designPressTemp || 'TBD'}\nSelected Equipment:\n${selectedProducts
                      .map((p) => `- ${p.name[siteLang]}`)
                      .join('\n')}`,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#1686C8] text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8]/10"
              >
                {isId ? 'Ajukan RFQ Paket Skid Ini' : 'Request RFQ for This Skid'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onLaunchAiReview(briefText);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#116b8e] transition-colors"
            >
              {isId ? 'Tinjau dengan Mr. Palapa' : 'Review Brief with Mr. Palapa'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
