import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  ChevronRight,
  Cog,
  Cpu,
  FileText,
  Filter,
  Layers,
  MessageSquare,
  Package,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import {
  INDIVIDUAL_CATEGORIES,
  INDIVIDUAL_PRODUCTS,
  SKID_BLUEPRINTS,
  SKID_ENGINEERING_LAYERS,
  SYSTEM_CATEGORIES,
  SYSTEM_SOLUTIONS,
  type IndividualCategoryId,
  type IndividualProduct,
  type SystemCategoryId,
  type SystemSolution,
  type TechnicalParamTag,
} from '../data/productsCatalog';
import type { AssessmentType, ServiceModuleId, SiteLanguage, WorkspaceTab } from '../types/vtba';
import { TechnicalSchematicSvg } from './TechnicalSchematicSvg';
import {
  ProductsRfqModal,
  SkidBriefModal,
  type RfqPrefillTarget,
} from './ProductsCommercialModals';

export interface ProductsInitialFocus {
  individualCategoryId?: IndividualCategoryId;
  systemCategoryId?: SystemCategoryId;
  productId?: string;
  systemId?: string;
  section?: 'individual' | 'systems' | 'skid-builder';
}

interface ProductsViewProps {
  siteLang: SiteLanguage;
  onStartConsultation: (opts?: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => void;
  onOpenServiceDetail: (serviceId: ServiceModuleId) => void;
  onNavigateTab: (tab: WorkspaceTab, opts?: { calculatorType?: AssessmentType }) => void;
  initialFocus?: ProductsInitialFocus | null;
}

type CatalogViewMode =
  | 'overview'
  | 'category-individual'
  | 'category-system'
  | 'product-detail'
  | 'system-detail';

type OfferingScopeFilter = 'all' | 'individual' | 'systems';
type ManufacturerFilter = 'all' | 'vendor-neutral' | 'project-rfq';

const PARAM_TAG_LABELS: { key: 'all' | TechnicalParamTag; en: string; id: string }[] = [
  { key: 'all', en: 'All Technical Domains', id: 'Semua Domain Teknis' },
  { key: 'rotating', en: 'Rotating & Motive', id: 'Mesin Berputar & Penggerak' },
  { key: 'high-pressure', en: 'High-Pressure Service', id: 'Layanan Tekanan Tinggi' },
  { key: 'thermal-duty', en: 'Thermal & Heat Transfer', id: 'Termal & Penukar Panas' },
  { key: 'modulating-control', en: 'Modulating & Loops', id: 'Kontrol Modulasi & Loop' },
  { key: 'safety-sil', en: 'Overpressure & SIL Safety', id: 'Keselamatan Tekanan & SIL' },
  { key: 'smart-iiot', en: 'Smart Field & IIoT', id: 'Instrumen Cerdas & IIoT' },
  { key: 'filtration-conditioning', en: 'Filtration & Conditioning', id: 'Filtrasi & Pengondisian' },
];

export const ProductsView: React.FC<ProductsViewProps> = ({
  siteLang,
  onStartConsultation,
  onNavigateTab,
  initialFocus,
}) => {
  const isId = siteLang === 'id';
  const topContainerRef = useRef<HTMLDivElement | null>(null);

  const initialMode: CatalogViewMode = initialFocus?.productId
    ? 'product-detail'
    : initialFocus?.systemId
    ? 'system-detail'
    : initialFocus?.individualCategoryId
    ? 'category-individual'
    : initialFocus?.systemCategoryId
    ? 'category-system'
    : 'overview';

  const [viewMode, setViewMode] = useState<CatalogViewMode>(initialMode);
  const [activeIndCategory, setActiveIndCategory] = useState<IndividualCategoryId>(
    initialFocus?.individualCategoryId || 'pumps'
  );
  const [activeSysCategory, setActiveSysCategory] = useState<SystemCategoryId>(
    initialFocus?.systemCategoryId || 'skid-packages'
  );
  const [activeProductId, setActiveProductId] = useState<string>(
    initialFocus?.productId || INDIVIDUAL_PRODUCTS[0].id
  );
  const [activeSystemId, setActiveSystemId] = useState<string>(
    initialFocus?.systemId || SYSTEM_SOLUTIONS[0].id
  );

  useEffect(() => {
    if (!initialFocus) {
      setViewMode('overview');
      return;
    }
    if (initialFocus.productId) {
      setActiveProductId(initialFocus.productId);
      setViewMode('product-detail');
    } else if (initialFocus.systemId) {
      setActiveSystemId(initialFocus.systemId);
      setViewMode('system-detail');
    } else if (initialFocus.individualCategoryId) {
      setActiveIndCategory(initialFocus.individualCategoryId);
      setViewMode('category-individual');
    } else if (initialFocus.systemCategoryId) {
      setActiveSysCategory(initialFocus.systemCategoryId);
      setViewMode('category-system');
    } else if (initialFocus.section) {
      setViewMode('overview');
      setOfferingScope(
        initialFocus.section === 'individual'
          ? 'individual'
          : initialFocus.section === 'systems'
          ? 'systems'
          : 'all'
      );
      const targetId =
        initialFocus.section === 'individual'
          ? 'individual-products-section'
          : initialFocus.section === 'systems'
          ? 'integrated-systems-section'
          : 'skid-integration-workbench';
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [initialFocus]);

  // Global search & multi-facet filters
  const [searchQuery, setSearchQuery] = useState('');
  const [offeringScope, setOfferingScope] = useState<OfferingScopeFilter>('all');
  const [selectedParamTag, setSelectedParamTag] = useState<'all' | TechnicalParamTag>('all');
  const [manufacturerFilter, setManufacturerFilter] = useState<ManufacturerFilter>('all');
  const [onlyCalculators, setOnlyCalculators] = useState(false);

  // Skid integration stack + modals
  const [selectedSkidIds, setSelectedSkidIds] = useState<string[]>([
    'ind-centrifugal-pumps',
    'ind-strainers',
    'ind-pneumatic-control-valves',
    'ind-psv',
    'ind-process-transmitters',
    'ind-vibration-sensors',
  ]);
  const [activeBlueprintId, setActiveBlueprintId] = useState<string | null>('bp-booster-vfd');
  const [rfqTarget, setRfqTarget] = useState<RfqPrefillTarget | null>(null);
  const [briefOpen, setBriefOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const scrollToTop = () => {
    setTimeout(() => {
      topContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const openIndividualCategory = (catId: IndividualCategoryId) => {
    setActiveIndCategory(catId);
    setViewMode('category-individual');
    scrollToTop();
  };

  const openSystemCategory = (catId: SystemCategoryId) => {
    setActiveSysCategory(catId);
    setViewMode('category-system');
    scrollToTop();
  };

  const openProductDetail = (productId: string) => {
    const prod = INDIVIDUAL_PRODUCTS.find((p) => p.id === productId);
    if (prod) setActiveIndCategory(prod.categoryId);
    setActiveProductId(productId);
    setViewMode('product-detail');
    scrollToTop();
  };

  const openSystemDetail = (systemId: string) => {
    const sys = SYSTEM_SOLUTIONS.find((s) => s.id === systemId);
    if (sys) setActiveSysCategory(sys.categoryId);
    setActiveSystemId(systemId);
    setViewMode('system-detail');
    scrollToTop();
  };

  const backToOverview = () => {
    setViewMode('overview');
    scrollToTop();
  };

  const toggleProductInSkid = (productId: string) => {
    setActiveBlueprintId(null);
    setSelectedSkidIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const applyBlueprint = (blueprintId: string) => {
    const bp = SKID_BLUEPRINTS.find((b) => b.id === blueprintId);
    if (!bp) return;
    setActiveBlueprintId(bp.id);
    setSelectedSkidIds(bp.includedProductIds);
  };

  const loadSystemIntoSkid = (sys: SystemSolution) => {
    const validIds = sys.relatedProductIds.filter((id) =>
      INDIVIDUAL_PRODUCTS.some((p) => p.id === id)
    );
    if (validIds.length === 0) return;
    setActiveBlueprintId(null);
    setSelectedSkidIds(validIds);
    setViewMode('overview');
    setTimeout(() => {
      document.getElementById('skid-integration-workbench')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const selectedSkidItems = useMemo(
    () => INDIVIDUAL_PRODUCTS.filter((p) => selectedSkidIds.includes(p.id)),
    [selectedSkidIds]
  );

  const activeBlueprint = useMemo(
    () => SKID_BLUEPRINTS.find((b) => b.id === activeBlueprintId) || null,
    [activeBlueprintId]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    offeringScope !== 'all' ||
    selectedParamTag !== 'all' ||
    manufacturerFilter !== 'all' ||
    onlyCalculators;

  const resetFilters = () => {
    setSearchQuery('');
    setOfferingScope('all');
    setSelectedParamTag('all');
    setManufacturerFilter('all');
    setOnlyCalculators(false);
  };

  const filteredProducts = useMemo(() => {
    if (offeringScope === 'systems') return [];
    return INDIVIDUAL_PRODUCTS.filter((prod) => {
      if (selectedParamTag !== 'all' && !prod.parameterTags.includes(selectedParamTag)) {
        return false;
      }
      if (onlyCalculators && !prod.calculatorType) {
        return false;
      }
      if (manufacturerFilter === 'vendor-neutral') {
        const text = prod.manufacturerInfo.en.toLowerCase();
        if (!text.includes('vendor-neutral') && !text.includes('multi-principal')) return false;
      }
      if (manufacturerFilter === 'project-rfq') {
        const text = prod.availabilityNote.en.toLowerCase();
        if (!text.includes('rfq') && !text.includes('project')) return false;
      }
      if (!normalizedQuery) return true;
      const cat = INDIVIDUAL_CATEGORIES.find((c) => c.id === prod.categoryId);
      const haystack = [
        prod.name[siteLang],
        prod.name.en,
        cat?.name[siteLang] || '',
        prod.overview[siteLang],
        prod.operatingPrinciple[siteLang],
        prod.standards,
        ...prod.applications[siteLang],
        ...prod.configurations[siteLang],
        ...prod.materials[siteLang],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [
    offeringScope,
    selectedParamTag,
    onlyCalculators,
    manufacturerFilter,
    normalizedQuery,
    siteLang,
  ]);

  const filteredSystems = useMemo(() => {
    if (offeringScope === 'individual') return [];
    return SYSTEM_SOLUTIONS.filter((sys) => {
      if (onlyCalculators && !sys.calculatorType) return false;
      if (selectedParamTag !== 'all') {
        const linked = INDIVIDUAL_PRODUCTS.filter((p) => sys.relatedProductIds.includes(p.id));
        if (!linked.some((p) => p.parameterTags.includes(selectedParamTag))) return false;
      }
      if (!normalizedQuery) return true;
      const cat = SYSTEM_CATEGORIES.find((c) => c.id === sys.categoryId);
      const haystack = [
        sys.name[siteLang],
        sys.name.en,
        cat?.name[siteLang] || '',
        sys.overview[siteLang],
        sys.functionalDescription[siteLang],
        sys.standards,
        ...sys.applications[siteLang],
        ...sys.mainEquipment[siteLang],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [offeringScope, onlyCalculators, selectedParamTag, normalizedQuery, siteLang]);

  const handleOpenCalculator = (calcType?: AssessmentType) => {
    onNavigateTab('calculators', calcType ? { calculatorType: calcType } : undefined);
  };

  const handleConsultProduct = (prod: IndividualProduct) => {
    const cat = INDIVIDUAL_CATEGORIES.find((c) => c.id === prod.categoryId);
    onStartConsultation({
      serviceId: prod.relatedService,
      promptTitle: `Equipment Specification: ${prod.name[siteLang]}`,
      promptSummary: [
        `Equipment Item: ${prod.name[siteLang]} (${cat?.name[siteLang] || prod.categoryId})`,
        `Applicable Standards: ${prod.standards}`,
        `Overview: ${prod.overview[siteLang]}`,
        `Mechanical Tie-In: ${prod.mechanicalInterface[siteLang]}`,
        `Control / Signal Interface: ${prod.controlInterface[siteLang]}`,
        ``,
        `Please advise on required operating inputs, hydraulic/thermal/sizing checks, material compatibility, vendor-neutral selection criteria, and missing parameters needed before issuing an RFQ.`,
      ].join('\n'),
    });
  };

  const handleConsultSystem = (sys: SystemSolution) => {
    const cat = SYSTEM_CATEGORIES.find((c) => c.id === sys.categoryId);
    onStartConsultation({
      serviceId: sys.relatedService,
      promptTitle: `System Engineering: ${sys.name[siteLang]}`,
      promptSummary: [
        `Integrated System: ${sys.name[siteLang]} (${cat?.name[siteLang] || sys.categoryId})`,
        `Standards: ${sys.standards}`,
        `System Architecture: ${sys.systemArchitecture[siteLang]}`,
        `Main Subsystems:\n- ${sys.mainEquipment[siteLang].join('\n- ')}`,
        `Mechanical Interfaces: ${sys.mechanicalInterfaces[siteLang]}`,
        `Instrumentation & Control: ${sys.instrumentationInterfaces[siteLang]}`,
        `Digital Integration: ${sys.digitalIntegration[siteLang]}`,
        ``,
        `Please structure the preliminary process & engineering checklist, sizing gaps, P&ID battery limits, and FAT/commissioning requirements for our facility.`,
      ].join('\n'),
    });
  };

  const handleLaunchSkidConsultation = () => {
    if (selectedSkidItems.length === 0) return;
    const title = activeBlueprint
      ? activeBlueprint.name[siteLang]
      : isId
      ? `Integrasi Paket Sistem Skid (${selectedSkidItems.length} Peralatan)`
      : `Integrated Skid System Package (${selectedSkidItems.length} Equipment Lines)`;
    const breakdown = selectedSkidItems
      .map(
        (item) =>
          `- [Layer 0${item.skidLayer}] ${item.name[siteLang]} (${item.standards})\n  Mech: ${item.mechanicalInterface[siteLang]}\n  Ctrl: ${item.controlInterface[siteLang]}`
      )
      .join('\n');
    onStartConsultation({
      serviceId: 'engineering-solutions',
      promptTitle: title,
      promptSummary: [
        `Target Skid Package: ${title}`,
        activeBlueprint ? `Control Philosophy: ${activeBlueprint.controlArchitecture[siteLang]}` : null,
        `Selected Equipment Stack Across 4 Engineering Layers:`,
        breakdown,
        ``,
        `Please review the preliminary battery limits, piping/instrumentation compatibility, panel I/O count, FAT test scope, and missing operating parameters required to size and quote this skid.`,
      ]
        .filter(Boolean)
        .join('\n'),
    });
  };

  const currentIndCat =
    INDIVIDUAL_CATEGORIES.find((c) => c.id === activeIndCategory) || INDIVIDUAL_CATEGORIES[0];
  const currentSysCat =
    SYSTEM_CATEGORIES.find((c) => c.id === activeSysCategory) || SYSTEM_CATEGORIES[0];
  const currentProduct =
    INDIVIDUAL_PRODUCTS.find((p) => p.id === activeProductId) || INDIVIDUAL_PRODUCTS[0];
  const currentSystem =
    SYSTEM_SOLUTIONS.find((s) => s.id === activeSystemId) || SYSTEM_SOLUTIONS[0];

  const markImgFailed = (key: string) =>
    setFailedImages((prev) => ({ ...prev, [key]: true }));

  return (
    <div ref={topContainerRef} className="flex-1 bg-[#F6F9FC] dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* ================================================================ */}
        {/* VIEW 1: PRODUCT DETAIL PAGE (13 REQUIRED SECTIONS)               */}
        {/* ================================================================ */}
        {viewMode === 'product-detail' && (() => {
          const prod = currentProduct;
          const cat = INDIVIDUAL_CATEGORIES.find((c) => c.id === prod.categoryId) || currentIndCat;
          const layer = SKID_ENGINEERING_LAYERS.find((l) => l.id === prod.skidLayer);
          const relatedProds = INDIVIDUAL_PRODUCTS.filter((p) =>
            prod.relatedProductIds.includes(p.id)
          );
          const relatedSyss = SYSTEM_SOLUTIONS.filter((s) =>
            prod.relatedSolutionIds.includes(s.id)
          );
          const inSkid = selectedSkidIds.includes(prod.id);

          return (
            <div className="space-y-6">
              {/* Breadcrumb */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-[#526477] dark:text-slate-400"
              >
                <button
                  type="button"
                  onClick={backToOverview}
                  className="font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Produk' : 'Products'}
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <button
                  type="button"
                  onClick={() => openIndividualCategory(cat.id)}
                  className="hover:underline"
                >
                  {cat.name[siteLang]}
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-[#101E3A] dark:text-white">
                  {prod.name[siteLang]}
                </span>
              </nav>

              {/* Hero Detail Card (Sections 1, 2, 3, Actions) */}
              <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      <span>{cat.name[siteLang]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#526477] dark:text-slate-400">
                        {layer?.code}
                      </span>
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
                      {prod.name[siteLang]}
                    </h1>

                    <p className="text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
                      {prod.overview[siteLang]}
                    </p>

                    <div className="text-xs font-mono text-[#101E3A] dark:text-slate-200 bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 rounded-lg px-3.5 py-2.5">
                      <span className="font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                        {isId ? 'Standar & Kode Acuan: ' : 'Applicable Standards: '}
                      </span>
                      {prod.standards}
                    </div>

                    {/* Commercial & Engineering Action Buttons */}
                    <div className="pt-2 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRfqTarget({
                            itemType: 'individual',
                            itemName: prod.name[siteLang],
                            relatedService: prod.relatedService,
                            suggestedApplication: prod.applications[siteLang].join(', '),
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                      >
                        {isId ? 'Minta Penawaran (RFQ)' : 'Request for Quotation'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConsultProduct(prod)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#38BDF8]" />
                        {isId ? 'Tanya Mr. Palapa (PALAPA)' : 'Ask Mr. Palapa Spec Advisor'}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleProductInSkid(prod.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border transition-colors ${
                          inSkid
                            ? 'border-[#1686C8] bg-[#1686C8]/10 text-[#101E3A] dark:text-[#38BDF8]'
                            : 'border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8]'
                        }`}
                      >
                        {inSkid ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        {inSkid
                          ? isId
                            ? 'Terpasang di Skid Builder'
                            : 'Added to Skid Stack'
                          : isId
                          ? 'Tambah ke Paket Skid'
                          : 'Add to Skid Stack'}
                      </button>

                      {prod.calculatorType && (
                        <button
                          type="button"
                          onClick={() => handleOpenCalculator(prod.calculatorType)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#1686C8] dark:text-[#38BDF8] hover:border-[#1686C8]"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          {isId ? 'Buka Kalkulator Sizing' : 'Open Sizing Calculator'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Product Studio Visual + Technical SVG Schematic */}
                  <div className="lg:col-span-5 space-y-3">
                    {!failedImages[`prod-${prod.id}`] && (
                      <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC]">
                        <img
                          src={prod.imageSrc}
                          alt={prod.name[siteLang]}
                          referrerPolicy="no-referrer"
                          onError={() => markImgFailed(`prod-${prod.id}`)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <TechnicalSchematicSvg kind={prod.schematic} title={prod.name[siteLang]} />
                  </div>
                </div>
              </section>

              {/* Sections 4–10 & 13 Structured Engineering Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-5">
                  {/* 4. Functional Role & Operating Principle */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-2.5">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Peran Fungsional & Prinsip Kerja' : 'Functional Role & Operating Principle'}
                    </h2>
                    <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                      {prod.operatingPrinciple[siteLang]}
                    </p>
                  </section>

                  {/* 5. Industrial Applications */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Aplikasi Industri Utama' : 'Industrial Applications'}
                    </h2>
                    <ul className="space-y-2 text-sm text-[#526477] dark:text-slate-300">
                      {prod.applications[siteLang].map((app) => (
                        <li key={app} className="flex items-start gap-2.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                          <span>{app}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* 6. Technical Specifications & Operating Parameters */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId
                        ? 'Spesifikasi Teknis & Parameter Desain yang Dibutuhkan'
                        : 'Technical Specifications & Operating Parameters'}
                    </h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {prod.technicalSpecs.map((spec) => (
                        <div
                          key={spec.label.en}
                          className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-2 text-xs sm:text-sm"
                        >
                          <span className="font-semibold text-[#101E3A] dark:text-slate-200 sm:w-44 shrink-0">
                            {spec.label[siteLang]}
                          </span>
                          <span className="text-[#526477] dark:text-slate-300 sm:text-right">
                            {spec.value[siteLang]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* 7. Configurations & 8. Materials */}
                  <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-2.5">
                      <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {isId ? 'Konfigurasi & Opsi Tersedia' : 'Available Configurations & Options'}
                      </h2>
                      <ul className="space-y-1.5 text-xs text-[#526477] dark:text-slate-300">
                        {prod.configurations[siteLang].map((cfg) => (
                          <li key={cfg} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#1686C8] shrink-0" />
                            <span>{cfg}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-2.5">
                      <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {isId ? 'Material Konstruksi Umum' : 'Materials of Construction'}
                      </h2>
                      <ul className="space-y-1.5 text-xs text-[#526477] dark:text-slate-300">
                        {prod.materials[siteLang].map((mat) => (
                          <li key={mat} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#1686C8] shrink-0" />
                            <span>{mat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>
                </div>

                {/* Right Column: Interfaces, Principal/Manufacturer Info, Datasheet, Related Items */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Skid & System Integration Interfaces */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      {layer?.code} · {layer?.title[siteLang]}
                    </div>
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Antarmuka Integrasi Sistem' : 'System Integration Interfaces'}
                    </h2>
                    <div className="space-y-2.5 text-xs text-[#526477] dark:text-slate-300">
                      <div>
                        <span className="font-semibold text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Mekanikal & Perpipaan: ' : 'Mechanical & Piping: '}
                        </span>
                        {prod.mechanicalInterface[siteLang]}
                      </div>
                      <div>
                        <span className="font-semibold text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Sinyal & Kontrol: ' : 'Instrumentation & Control: '}
                        </span>
                        {prod.controlInterface[siteLang]}
                      </div>
                    </div>
                  </section>

                  {/* 10. Manufacturer / Principal Info + 13. Availability & Datasheet Status */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#101E3A] dark:text-white">
                      <ShieldCheck className="w-4 h-4 text-[#1686C8] shrink-0" />
                      <span>
                        {isId
                          ? 'Informasi Principal, Ketersediaan & Datasheet'
                          : 'Principal Neutrality, Availability & Documentation'}
                      </span>
                    </div>
                    <div className="space-y-2 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                      <p>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Principal / Merek: ' : 'Manufacturer / Principal: '}
                        </strong>
                        {prod.manufacturerInfo[siteLang]}
                      </p>
                      <p>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Ketersediaan & Lead Time: ' : 'Availability: '}
                        </strong>
                        {prod.availabilityNote[siteLang]}
                      </p>
                      <p>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Dokumentasi Teknis: ' : 'Datasheet & Drawings: '}
                        </strong>
                        {prod.datasheetNote[siteLang]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setRfqTarget({
                          itemType: 'individual',
                          itemName: `${prod.name[siteLang]} (Datasheet & Quotation Request)`,
                          relatedService: prod.relatedService,
                        })
                      }
                      className="w-full px-3.5 py-2 text-xs font-semibold rounded-lg border border-[#1686C8] text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8]/10 transition-colors"
                    >
                      {isId ? 'Minta Datasheet & Penawaran Proyek' : 'Request Project Datasheet & Quote'}
                    </button>
                  </section>

                  {/* 12. Related Integrated System Solutions */}
                  {relatedSyss.length > 0 && (
                    <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                      <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {isId
                          ? 'Terintegrasi dalam Sistem & Paket Skid Berikut'
                          : 'Used in Related Integrated System Solutions'}
                      </h2>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {relatedSyss.map((sys) => {
                          const sCat = SYSTEM_CATEGORIES.find((c) => c.id === sys.categoryId);
                          return (
                            <button
                              key={sys.id}
                              type="button"
                              onClick={() => openSystemDetail(sys.id)}
                              className="w-full py-2.5 first:pt-0 last:pb-0 text-left flex items-center justify-between gap-2 group"
                            >
                              <div>
                                <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                                  {sCat?.name[siteLang]}
                                </div>
                                <div className="text-xs font-bold text-[#101E3A] dark:text-white group-hover:text-[#1686C8]">
                                  {sys.name[siteLang]}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-[#526477] group-hover:text-[#1686C8] shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* 11. Related Individual Products */}
                  {relatedProds.length > 0 && (
                    <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                      <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                        {isId ? 'Peralatan Pendukung & Terkait' : 'Related Products & Auxiliaries'}
                      </h2>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {relatedProds.map((rp) => (
                          <button
                            key={rp.id}
                            type="button"
                            onClick={() => openProductDetail(rp.id)}
                            className="w-full py-2.5 first:pt-0 last:pb-0 text-left flex items-center justify-between gap-2 group"
                          >
                            <div>
                              <div className="text-xs font-bold text-[#101E3A] dark:text-white group-hover:text-[#1686C8]">
                                {rp.name[siteLang]}
                              </div>
                              <div className="text-[11px] font-mono text-[#526477] dark:text-slate-400">
                                {rp.standards}
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#526477] group-hover:text-[#1686C8] shrink-0" />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* VIEW 2: INTEGRATED SYSTEM SOLUTION DETAIL PAGE (13 SECTIONS)     */}
        {/* ================================================================ */}
        {viewMode === 'system-detail' && (() => {
          const sys = currentSystem;
          const sCat = SYSTEM_CATEGORIES.find((c) => c.id === sys.categoryId) || currentSysCat;
          const linkedProds = INDIVIDUAL_PRODUCTS.filter((p) =>
            sys.relatedProductIds.includes(p.id)
          );
          const layerBreakdown = SKID_ENGINEERING_LAYERS.map((layer) => ({
            layer,
            items: linkedProds.filter((p) => p.skidLayer === layer.id),
          }));

          return (
            <div className="space-y-6">
              {/* Breadcrumb */}
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-xs text-[#526477] dark:text-slate-400"
              >
                <button
                  type="button"
                  onClick={backToOverview}
                  className="font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  {isId ? 'Produk' : 'Products'}
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <button
                  type="button"
                  onClick={() => openSystemCategory(sCat.id)}
                  className="hover:underline"
                >
                  {sCat.name[siteLang]}
                </button>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-semibold text-[#101E3A] dark:text-white">
                  {sys.name[siteLang]}
                </span>
              </nav>

              {/* System Hero Card */}
              <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      <span>{sCat.name[siteLang]}</span>
                      {sys.isSkidPackage && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{isId ? 'PAKET SKID TERUJI FAT' : 'MODULAR FAT-TESTED SKID'}</span>
                        </>
                      )}
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
                      {sys.name[siteLang]}
                    </h1>

                    <p className="text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
                      {sys.overview[siteLang]}
                    </p>

                    <div className="text-xs font-mono text-[#101E3A] dark:text-slate-200 bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 rounded-lg px-3.5 py-2.5">
                      <span className="font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                        {isId ? 'Kode & Standar Sistem: ' : 'System Codes & Standards: '}
                      </span>
                      {sys.standards}
                    </div>

                    <div className="pt-2 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          setRfqTarget({
                            itemType: 'system',
                            itemName: sys.name[siteLang],
                            relatedService: sys.relatedService,
                            suggestedApplication: sys.typicalConfiguration[siteLang],
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                      >
                        {isId ? 'Minta Penawaran Sistem (RFQ)' : 'Request System Quotation'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleConsultSystem(sys)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#38BDF8]" />
                        {isId ? 'Konsultasi Arsitektur Mr. Palapa' : 'Ask Mr. Palapa System Advisor'}
                      </button>

                      <button
                        type="button"
                        onClick={() => loadSystemIntoSkid(sys)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8]"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#1686C8]" />
                        {isId ? 'Muat ke Skid Builder' : 'Load into Skid Builder'}
                      </button>

                      {sys.calculatorType && (
                        <button
                          type="button"
                          onClick={() => handleOpenCalculator(sys.calculatorType)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#1686C8] dark:text-[#38BDF8] hover:border-[#1686C8]"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          {isId ? 'Kalkulator Sizing' : 'Sizing Calculator'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    {!failedImages[`sys-${sys.id}`] && (
                      <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#DCE4EE] dark:border-slate-800 bg-[#F6F9FC]">
                        <img
                          src={sys.imageSrc}
                          alt={sys.name[siteLang]}
                          referrerPolicy="no-referrer"
                          onError={() => markImgFailed(`sys-${sys.id}`)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <TechnicalSchematicSvg kind={sys.schematic} title={sys.name[siteLang]} />
                  </div>
                </div>
              </section>

              {/* 13 System Engineering Sections Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-5">
                  {/* Functional Description & Architecture */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                        {isId ? 'Deskripsi Fungsional Sistem' : 'Functional Description'}
                      </h2>
                      <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                        {sys.functionalDescription[siteLang]}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                      <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                        {isId ? 'Arsitektur & Alur Proses Sistem' : 'System Architecture & Process Flow'}
                      </h2>
                      <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                        {sys.systemArchitecture[siteLang]}
                      </p>
                    </div>
                  </section>

                  {/* 4-Layer Skid Integration Breakdown */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId
                        ? 'Pemetaan Integrasi 4 Lapisan Peralatan'
                        : '4-Layer Equipment Integration Mapping'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {layerBreakdown.map(({ layer, items }) => (
                        <div
                          key={layer.id}
                          className="rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 p-3.5 space-y-1.5"
                        >
                          <div className="text-[11px] font-mono font-bold text-[#1686C8] dark:text-[#38BDF8]">
                            {layer.code} · {layer.title[siteLang]}
                          </div>
                          {items.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {items.map((prod) => (
                                <button
                                  key={prod.id}
                                  type="button"
                                  onClick={() => openProductDetail(prod.id)}
                                  className="text-left text-xs font-semibold text-[#101E3A] dark:text-slate-200 underline decoration-[#1686C8]/50 hover:text-[#1686C8]"
                                >
                                  {prod.name[siteLang]}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-[#526477] dark:text-slate-400">
                              {isId ? 'Opsional sesuai P&ID' : 'Optional per facility P&ID'}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Interfaces Matrix */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 space-y-3">
                    <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
                      {isId
                        ? 'Antarmuka Mekanikal, Instrumentasi & Integrasi Digital'
                        : 'Mechanical, Instrumentation & Digital Interfaces'}
                    </h2>
                    <div className="space-y-2.5 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                      <div>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Mekanikal & Perpipaan: ' : 'Mechanical & Piping Interfaces: '}
                        </strong>
                        {sys.mechanicalInterfaces[siteLang]}
                      </div>
                      <div>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Instrumentasi & Kontrol: ' : 'Instrumentation & Control Loops: '}
                        </strong>
                        {sys.instrumentationInterfaces[siteLang]}
                      </div>
                      <div>
                        <strong className="text-[#101E3A] dark:text-slate-100">
                          {isId ? 'Otomasi & Integrasi Digital: ' : 'Automation & Digital Capabilities: '}
                        </strong>
                        {sys.digitalIntegration[siteLang]}
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right column: Main Equipment, Sizing, Config, Deliverables, Clickable Individual Products */}
                <div className="lg:col-span-5 space-y-5">
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Peralatan & Subsistem Utama' : 'Main Equipment & Subsystems'}
                    </h2>
                    <ul className="space-y-1.5 text-xs text-[#526477] dark:text-slate-300">
                      {sys.mainEquipment[siteLang].map((eq) => (
                        <li key={eq} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1686C8] shrink-0" />
                          <span>{eq}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-[#526477] dark:text-slate-300">
                      <strong className="text-[#101E3A] dark:text-slate-100">
                        {isId ? 'Konfigurasi Paket Standar: ' : 'Typical Package Scope: '}
                      </strong>
                      {sys.typicalConfiguration[siteLang]}
                    </div>
                  </section>

                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Pertimbangan Rekayasa & Sizing' : 'Engineering & Sizing Considerations'}
                    </h2>
                    <ul className="space-y-1.5 text-xs text-[#526477] dark:text-slate-300">
                      {sys.sizingConsiderations[siteLang].map((sz) => (
                        <li key={sz} className="flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                          <span>{sz}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                      {isId ? 'Aplikasi Industri & Deliverables' : 'Applications & Project Deliverables'}
                    </h2>
                    <div className="text-xs text-[#526477] dark:text-slate-300">
                      <strong className="text-[#101E3A] dark:text-slate-100">
                        {isId ? 'Aplikasi: ' : 'Applications: '}
                      </strong>
                      {sys.applications[siteLang].join(' · ')}
                    </div>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-[#526477] dark:text-slate-300">
                      {sys.deliverables[siteLang].map((del) => (
                        <li key={del} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1686C8] shrink-0 mt-0.5" />
                          <span>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  {/* Bidirectional clickable links to Individual Products */}
                  <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 space-y-3">
                    <h2 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                      {isId
                        ? 'Peralatan Individual di Dalam Sistem Ini'
                        : 'Related Individual Equipment in This System'}
                    </h2>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {linkedProds.map((lp) => (
                        <button
                          key={lp.id}
                          type="button"
                          onClick={() => openProductDetail(lp.id)}
                          className="w-full py-2 first:pt-0 last:pb-0 text-left flex items-center justify-between gap-2 group"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#101E3A] dark:text-white group-hover:text-[#1686C8]">
                              {lp.name[siteLang]}
                            </div>
                            <div className="text-[11px] font-mono text-[#526477] dark:text-slate-400">
                              Layer 0{lp.skidLayer} · {lp.standards}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#526477] group-hover:text-[#1686C8] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* VIEW 3: INDIVIDUAL CATEGORY CATALOG VIEW                         */}
        {/* ================================================================ */}
        {viewMode === 'category-individual' && (() => {
          const cat = currentIndCat;
          const catProducts = INDIVIDUAL_PRODUCTS.filter((p) => p.categoryId === cat.id).filter(
            (p) => {
              if (selectedParamTag !== 'all' && !p.parameterTags.includes(selectedParamTag))
                return false;
              if (!normalizedQuery) return true;
              return `${p.name[siteLang]} ${p.overview[siteLang]} ${p.standards} ${p.applications[
                siteLang
              ].join(' ')}`
                .toLowerCase()
                .includes(normalizedQuery);
            }
          );

          return (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={backToOverview}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {isId ? 'Kembali ke Katalog Produk' : 'Back to Products Overview'}
                </button>
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Produk Individual' : 'Individual Products'} · {cat.name[siteLang]}
                </div>
              </div>

              {/* Category Hero Header */}
              <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="text-xs font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                    CATEGORY 0{cat.order} · SKID LAYER 0{cat.skidLayer}
                  </div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
                    {cat.name[siteLang]}
                  </h1>
                  <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed max-w-2xl">
                    {cat.summary[siteLang]}
                  </p>
                  {/* Switch Category Quick Bar */}
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {INDIVIDUAL_CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => openIndividualCategory(c.id)}
                        className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md border transition-colors ${
                          c.id === cat.id
                            ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                            : 'bg-[#F6F9FC] dark:bg-slate-950 text-[#526477] dark:text-slate-300 border-[#DCE4EE] dark:border-slate-800 hover:border-[#1686C8]'
                        }`}
                      >
                        {c.name[siteLang]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-4">
                  <TechnicalSchematicSvg kind={cat.schematic} title={cat.name[siteLang]} />
                </div>
              </section>

              {/* Category Search & Product Cards */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs font-semibold text-[#101E3A] dark:text-slate-200">
                  {catProducts.length}{' '}
                  {isId ? 'lini peralatan ditemukan' : 'equipment lines in this category'}
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isId ? 'Filter di kategori ini...' : 'Filter within this category...'
                    }
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {catProducts.map((prod) => {
                  const inSkid = selectedSkidIds.includes(prod.id);
                  return (
                    <article
                      key={prod.id}
                      className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-[#1686C8] transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#526477] dark:text-slate-400">
                          <span className="font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                            Layer 0{prod.skidLayer}
                          </span>
                          <span className="truncate">{prod.standards}</span>
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                          {prod.name[siteLang]}
                        </h2>
                        <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                          {prod.overview[siteLang]}
                        </p>
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-[#526477] dark:text-slate-400">
                          <strong className="text-[#101E3A] dark:text-slate-200">
                            {isId ? 'Aplikasi: ' : 'Applications: '}
                          </strong>
                          {prod.applications[siteLang].slice(0, 2).join(' · ')}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => openProductDetail(prod.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                          >
                            {isId ? 'Detail Produk' : 'View Product Details'}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleProductInSkid(prod.id)}
                            className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                              inSkid
                                ? 'border-[#1686C8] bg-[#1686C8]/10 text-[#1686C8] dark:text-[#38BDF8]'
                                : 'border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300'
                            }`}
                          >
                            {inSkid ? (isId ? 'Di Skid' : 'In Skid') : '+ Skid'}
                          </button>
                        </div>
                        <div className="flex items-center justify-between text-[11px] pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setRfqTarget({
                                itemType: 'individual',
                                itemName: prod.name[siteLang],
                                relatedService: prod.relatedService,
                              })
                            }
                            className="font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                          >
                            {isId ? 'Minta RFQ' : 'Request RFQ'}
                          </button>
                          {prod.calculatorType && (
                            <button
                              type="button"
                              onClick={() => handleOpenCalculator(prod.calculatorType)}
                              className="inline-flex items-center gap-1 font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                            >
                              <Calculator className="w-3 h-3" />
                              {isId ? 'Kalkulator' : 'Calculator'}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* VIEW 4: SYSTEM SOLUTION CATEGORY CATALOG VIEW                    */}
        {/* ================================================================ */}
        {viewMode === 'category-system' && (() => {
          const sCat = currentSysCat;
          const catSystems = SYSTEM_SOLUTIONS.filter((s) => s.categoryId === sCat.id);

          return (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={backToOverview}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {isId ? 'Kembali ke Katalog Produk' : 'Back to Products Overview'}
                </button>
                <div className="text-xs text-[#526477] dark:text-slate-400">
                  {isId ? 'Solusi Sistem Terpadu' : 'Integrated System Solutions'} ·{' '}
                  {sCat.name[siteLang]}
                </div>
              </div>

              <section className="bg-[#101E3A] text-white rounded-xl p-6 sm:p-7 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#38BDF8]">
                  INTEGRATED SYSTEM SOLUTIONS · DOMAIN 0{sCat.order}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold">
                  {sCat.name[siteLang]}
                </h1>
                <p className="text-sm text-slate-200 max-w-3xl leading-relaxed">
                  {sCat.summary[siteLang]}
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  {SYSTEM_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => openSystemCategory(c.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                        c.id === sCat.id
                          ? 'bg-[#38BDF8] text-[#101E3A]'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {c.name[siteLang]}
                    </button>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {catSystems.map((sys) => (
                  <article
                    key={sys.id}
                    className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between hover:border-[#1686C8] transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#526477] dark:text-slate-400">
                        <span className="font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                          {sys.isSkidPackage
                            ? isId
                              ? 'PAKET SKID MODULAR'
                              : 'MODULAR SKID PACKAGE'
                            : sCat.name[siteLang]}
                        </span>
                        <span className="truncate">{sys.standards}</span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-[#101E3A] dark:text-white">
                        {sys.name[siteLang]}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                        {sys.overview[siteLang]}
                      </p>
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs text-[#526477] dark:text-slate-400">
                        <div className="font-semibold text-[#101E3A] dark:text-slate-200">
                          {isId ? 'Cakupan Peralatan Utama:' : 'Included Subsystems:'}
                        </div>
                        {sys.mainEquipment[siteLang].slice(0, 3).map((item) => (
                          <div key={item} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => openSystemDetail(sys.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
                      >
                        {isId ? 'Detail Arsitektur Sistem' : 'View System Solution Details'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setRfqTarget({
                              itemType: 'system',
                              itemName: sys.name[siteLang],
                              relatedService: sys.relatedService,
                            })
                          }
                          className="font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                        >
                          {isId ? 'Minta RFQ' : 'Request RFQ'}
                        </button>
                        {sys.calculatorType && (
                          <button
                            type="button"
                            onClick={() => handleOpenCalculator(sys.calculatorType)}
                            className="inline-flex items-center gap-1 font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            {isId ? 'Kalkulator' : 'Calculator'}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })()}

        {/* ================================================================ */}
        {/* VIEW 5: MAIN PRODUCTS PLATFORM OVERVIEW (SECTIONS A, B & STACK)  */}
        {/* ================================================================ */}
        {viewMode === 'overview' && (
          <>
            {/* Main Page Header */}
            <section className="bg-[#101E3A] text-white rounded-xl p-6 sm:p-9 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                <div className="space-y-2 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                    <Package className="w-4 h-4" />
                    <span>VALNUSA INDUSTRIAL PRODUCTS &amp; ENGINEERING SYSTEMS</span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                    {isId
                      ? 'Peralatan Industri Individual & Solusi Sistem Terpadu'
                      : 'Industrial Equipment Catalog & Integrated System Solutions'}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {isId
                      ? 'Telusuri 9 kategori peralatan industri, katup, PSV, dan instrumentasi digital secara satuan, atau jelajahi paket sistem rekayasa terintegrasi termasuk Skid System Packages.'
                      : 'Source individual rotating machinery, heat exchangers, valves, PSVs, and digital instrumentation—or configure complete Integrated System Solutions and FAT-tested skid packages.'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <a
                    href="#individual-products-section"
                    className="px-3.5 py-2 min-h-[40px] inline-flex items-center text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    {isId ? 'A. Produk Individual (9)' : 'A. Individual Products (9)'}
                  </a>
                  <a
                    href="#integrated-systems-section"
                    className="px-3.5 py-2 min-h-[40px] inline-flex items-center text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    {isId ? 'B. Sistem Terpadu (4)' : 'B. Integrated Systems (4)'}
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setRfqTarget({
                        itemType: 'individual',
                        itemName: isId
                          ? 'Permintaan Penawaran Umum Peralatan / Sistem'
                          : 'General Equipment / System Quotation Request',
                      })
                    }
                    className="px-4 py-2 min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg bg-[#1686C8] hover:bg-[#1272AC] text-white transition-colors"
                  >
                    {isId ? 'Minta Penawaran (RFQ)' : 'Request Quotation (RFQ)'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* Search & Multi-Facet Filter Bar */}
            <section
              aria-label="Catalog search and filters"
              className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-3.5"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
                <div className="lg:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isId
                        ? 'Cari pompa, kompresor, PHE, ball valve, PSV, HART, skid...'
                        : 'Search pumps, compressors, exchangers, valves, PSV, IIoT, skids...'
                    }
                    className="w-full pl-9 pr-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <select
                    aria-label="Filter by offering type"
                    value={offeringScope}
                    onChange={(e) => setOfferingScope(e.target.value as OfferingScopeFilter)}
                    className="w-full px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                  >
                    <option value="all">
                      {isId ? 'Tipe: Semua Penawaran' : 'Scope: Individual + Integrated Systems'}
                    </option>
                    <option value="individual">
                      {isId ? 'Hanya Produk Individual (48)' : 'Individual Equipment Only (48)'}
                    </option>
                    <option value="systems">
                      {isId ? 'Hanya Solusi Sistem Terpadu (18)' : 'Integrated Systems Only (18)'}
                    </option>
                  </select>
                </div>

                <div className="lg:col-span-4 flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <select
                    aria-label="Filter by manufacturer neutrality"
                    value={manufacturerFilter}
                    onChange={(e) => setManufacturerFilter(e.target.value as ManufacturerFilter)}
                    className="flex-1 px-3 py-2 min-h-[40px] text-xs rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-100"
                  >
                    <option value="all">
                      {isId ? 'Principal: Semua Status' : 'Principal: All Options'}
                    </option>
                    <option value="vendor-neutral">
                      {isId ? 'Netral-Vendor (Multi-Principal)' : 'Vendor-Neutral (Multi-Principal)'}
                    </option>
                    <option value="project-rfq">
                      {isId ? 'Dikonfirmasi di RFQ / Proyek' : 'Confirmed at RFQ / Project-Specific'}
                    </option>
                  </select>

                  <label className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-200 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={onlyCalculators}
                      onChange={(e) => setOnlyCalculators(e.target.checked)}
                      className="rounded border-slate-300 text-[#1686C8]"
                    />
                    <span>{isId ? 'Ada Kalkulator' : 'Sizing Calc'}</span>
                  </label>
                </div>
              </div>

              {/* Technical Parameter Tag Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#526477] dark:text-slate-400 mr-1">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    {isId ? 'Parameter:' : 'Domain:'}
                  </span>
                  {PARAM_TAG_LABELS.map((tag) => {
                    const active = selectedParamTag === tag.key;
                    return (
                      <button
                        key={tag.key}
                        type="button"
                        onClick={() => setSelectedParamTag(tag.key)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                          active
                            ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8] dark:border-[#1686C8]'
                            : 'bg-white dark:bg-slate-900 text-[#526477] dark:text-slate-300 border-[#DCE4EE] dark:border-slate-700 hover:border-[#1686C8]'
                        }`}
                      >
                        {tag[siteLang]}
                      </button>
                    );
                  })}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                  >
                    {isId ? 'Reset Filter' : 'Reset Filters'}
                  </button>
                )}
              </div>
            </section>

            {/* Live Search / Filter Results Panel (only shown when user applies search or filter) */}
            {hasActiveFilters && (
              <section className="bg-white dark:bg-slate-900 border border-[#1686C8] dark:border-[#38BDF8] rounded-xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DCE4EE] dark:border-slate-800">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#101E3A] dark:text-white">
                    <Filter className="w-4 h-4 text-[#1686C8]" />
                    <span>
                      {isId
                        ? `Hasil Pencarian: ${filteredProducts.length} Produk Individual · ${filteredSystems.length} Solusi Sistem`
                        : `Filtered Results: ${filteredProducts.length} Individual Products · ${filteredSystems.length} Integrated Systems`}
                    </span>
                  </div>
                </div>

                {filteredProducts.length === 0 && filteredSystems.length === 0 ? (
                  <p className="text-sm text-[#526477] dark:text-slate-400">
                    {isId
                      ? 'Tidak ada produk atau sistem yang cocok dengan filter saat ini.'
                      : 'No products or integrated systems match your active search criteria.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredProducts.map((prod) => {
                      const cat = INDIVIDUAL_CATEGORIES.find((c) => c.id === prod.categoryId);
                      return (
                        <div
                          key={prod.id}
                          className="border border-[#DCE4EE] dark:border-slate-800 rounded-lg p-4 flex flex-col justify-between bg-[#F8FAFC] dark:bg-slate-950"
                        >
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                              {cat?.name[siteLang]}
                            </div>
                            <h3 className="font-display text-sm font-bold text-[#101E3A] dark:text-white">
                              {prod.name[siteLang]}
                            </h3>
                            <p className="text-xs text-[#526477] dark:text-slate-400 line-clamp-2">
                              {prod.overview[siteLang]}
                            </p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openProductDetail(prod.id)}
                              className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                            >
                              {isId ? 'Detail Produk ->' : 'Product Detail ->'}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleProductInSkid(prod.id)}
                              className="text-[11px] font-semibold text-[#101E3A] dark:text-slate-300"
                            >
                              {selectedSkidIds.includes(prod.id) ? '✓ Skid' : '+ Skid'}
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {filteredSystems.map((sys) => {
                      const sCat = SYSTEM_CATEGORIES.find((c) => c.id === sys.categoryId);
                      return (
                        <div
                          key={sys.id}
                          className="border border-[#1686C8]/50 rounded-lg p-4 flex flex-col justify-between bg-[#101E3A] text-white"
                        >
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-mono text-[#38BDF8]">
                              {sCat?.name[siteLang]}
                            </div>
                            <h3 className="font-display text-sm font-bold">{sys.name[siteLang]}</h3>
                            <p className="text-xs text-slate-300 line-clamp-2">
                              {sys.overview[siteLang]}
                            </p>
                          </div>
                          <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openSystemDetail(sys.id)}
                              className="text-xs font-semibold text-[#38BDF8] hover:underline"
                            >
                              {isId ? 'Detail Sistem ->' : 'System Detail ->'}
                            </button>
                            <button
                              type="button"
                              onClick={() => loadSystemIntoSkid(sys)}
                              className="text-[11px] font-semibold text-white/90 hover:text-white"
                            >
                              {isId ? 'Muat Skid' : 'Load Stack'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* ============================================================ */}
            {/* SECTION A: INDIVIDUAL PRODUCTS (9 CATEGORIES, 48 PRODUCTS)   */}
            {/* ============================================================ */}
            <section id="individual-products-section" className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#DCE4EE] dark:border-slate-800">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                    <Wrench className="w-4 h-4" />
                    <span>SECTION A · INDIVIDUAL PRODUCTS</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#101E3A] dark:text-white">
                    {isId
                      ? 'Peralatan Industri, Komponen & Instrumentasi'
                      : 'Industrial Equipment, Components & Instrumentation'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300 max-w-3xl">
                    {isId
                      ? '9 kategori utama mencakup 48 lini produk individual dengan halaman detail teknis, standar konstruksi, dan tautan langsung ke sistem terintegrasi.'
                      : '9 specialized equipment categories spanning 48 individual industrial equipment lines—each with full engineering detail views, RFQ workflows, and system compatibility.'}
                  </p>
                </div>
                <div className="text-xs font-mono font-semibold text-[#526477] dark:text-slate-400 shrink-0">
                  9 CATEGORIES · {INDIVIDUAL_PRODUCTS.length} ITEMS
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {INDIVIDUAL_CATEGORIES.map((cat) => {
                  const catItems = INDIVIDUAL_PRODUCTS.filter((p) => p.categoryId === cat.id);
                  const imgKey = `ind-cat-${cat.id}`;
                  return (
                    <article
                      key={cat.id}
                      className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#1686C8] transition-colors"
                    >
                      <div>
                        {!failedImages[imgKey] && (
                          <div className="aspect-[16/9] bg-[#F6F9FC] dark:bg-slate-950 overflow-hidden border-b border-[#DCE4EE] dark:border-slate-800 relative">
                            <img
                              src={cat.imageSrc}
                              alt={cat.name[siteLang]}
                              referrerPolicy="no-referrer"
                              onError={() => markImgFailed(imgKey)}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-[#101E3A]/90 text-[10px] font-mono font-semibold text-white">
                              0{cat.order} · SKID LAYER 0{cat.skidLayer}
                            </div>
                          </div>
                        )}

                        <div className="p-5 space-y-3">
                          <div>
                            <h3 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                              {cat.name[siteLang]}
                            </h3>
                            <p className="mt-1 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                              {cat.summary[siteLang]}
                            </p>
                          </div>

                          {/* Clickable subcategories / product items */}
                          <ul className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                            {catItems.map((prod) => (
                              <li key={prod.id}>
                                <button
                                  type="button"
                                  onClick={() => openProductDetail(prod.id)}
                                  className="w-full text-left flex items-center justify-between gap-2 text-xs text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8] dark:hover:text-[#38BDF8] group py-0.5"
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                                    <span className="truncate font-medium">
                                      {prod.name[siteLang]}
                                    </span>
                                  </span>
                                  <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-[#1686C8] shrink-0" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-slate-950 border-t border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openIndividualCategory(cat.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                        >
                          {isId
                            ? `Jelajahi Kategori (${catItems.length})`
                            : `Explore Category (${catItems.length})`}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        {cat.calculatorType && (
                          <button
                            type="button"
                            onClick={() => handleOpenCalculator(cat.calculatorType)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#526477] dark:text-slate-400 hover:text-[#1686C8]"
                          >
                            <Calculator className="w-3 h-3" />
                            {isId ? 'Sizing' : 'Calc'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ============================================================ */}
            {/* SECTION B: INTEGRATED SYSTEM SOLUTIONS (4 CATEGORIES, 18)    */}
            {/* ============================================================ */}
            <section id="integrated-systems-section" className="space-y-5 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#DCE4EE] dark:border-slate-800">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                    <Cog className="w-4 h-4" />
                    <span>SECTION B · INTEGRATED SYSTEM SOLUTIONS</span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#101E3A] dark:text-white">
                    {isId
                      ? 'Sistem Rekayasa, Integrasi Peralatan & Paket Turnkey'
                      : 'Engineered Systems, Equipment Integration & Turnkey Packages'}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#526477] dark:text-slate-300 max-w-3xl">
                    {isId
                      ? '4 domain solusi rekayasa yang menyatukan peralatan individual, perpipaan, kontrol, dan proteksi keselamatan ke dalam sistem fungsional siap operasi.'
                      : '4 engineering solution domains combining individual rotating equipment, thermal units, valves, instrumentation, and digital control—including modular Skid System Packages.'}
                  </p>
                </div>
                <div className="text-xs font-mono font-semibold text-[#526477] dark:text-slate-400 shrink-0">
                  4 DOMAINS · {SYSTEM_SOLUTIONS.length} SOLUTIONS
                </div>
              </div>

              {/* 4 Integrated System Domain Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {SYSTEM_CATEGORIES.map((sCat) => {
                  const catSystems = SYSTEM_SOLUTIONS.filter((s) => s.categoryId === sCat.id);
                  const imgKey = `sys-cat-${sCat.id}`;
                  return (
                    <article
                      key={sCat.id}
                      className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#1686C8] transition-colors"
                    >
                      <div>
                        <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-4 items-start border-b border-slate-100 dark:border-slate-800">
                          {!failedImages[imgKey] && (
                            <img
                              src={sCat.imageSrc}
                              alt={sCat.name[siteLang]}
                              referrerPolicy="no-referrer"
                              onError={() => markImgFailed(imgKey)}
                              className="w-full sm:w-28 h-24 object-cover rounded-lg border border-[#DCE4EE] dark:border-slate-700 shrink-0"
                            />
                          )}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-mono font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                              SYSTEM DOMAIN 0{sCat.order}
                            </div>
                            <h3 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                              {sCat.name[siteLang]}
                            </h3>
                            <p className="text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                              {sCat.summary[siteLang]}
                            </p>
                          </div>
                        </div>

                        <div className="p-5 sm:p-6 divide-y divide-slate-100 dark:divide-slate-800">
                          {catSystems.map((sys) => (
                            <div
                              key={sys.id}
                              className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                            >
                              <button
                                type="button"
                                onClick={() => openSystemDetail(sys.id)}
                                className="text-left group flex-1 min-w-0"
                              >
                                <div className="text-xs sm:text-sm font-bold text-[#101E3A] dark:text-white group-hover:text-[#1686C8] truncate">
                                  {sys.name[siteLang]}
                                </div>
                                <div className="text-[11px] text-[#526477] dark:text-slate-400 truncate">
                                  {sys.standards}
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() => openSystemDetail(sys.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-md border border-[#DCE4EE] dark:border-slate-700 text-[#1686C8] dark:text-[#38BDF8] hover:border-[#1686C8] shrink-0"
                              >
                                {isId ? 'Detail' : 'Inspect'}
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="px-6 py-3.5 bg-[#F8FAFC] dark:bg-slate-950 border-t border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => openSystemCategory(sCat.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                        >
                          {isId
                            ? `Lihat Semua ${sCat.name[siteLang]} (${catSystems.length})`
                            : `View All ${sCat.name[siteLang]} (${catSystems.length})`}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* ============================================================ */}
            {/* MODULAR SKID ARCHITECTURE WORKBENCH (4 BLUEPRINTS + BUILDER) */}
            {/* ============================================================ */}
            <section
              id="skid-integration-workbench"
              className="bg-[#101E3A] text-white rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                    <Cpu className="w-4 h-4" />
                    <span>
                      {isId
                        ? 'WORKBENCH INTEGRASI 4-LAPISAN · SKID SYSTEM PACKAGE'
                        : '4-LAYER MODULAR INTEGRATION WORKBENCH · SKID BLUEPRINTS'}
                    </span>
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold">
                    {isId
                      ? 'Rancang Paket Skid & Hasilkan Preliminary Engineering Brief'
                      : 'Configure Custom Skid Assemblies & Generate Engineering Briefs'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {isId
                      ? 'Muat salah satu blueprint referensi di bawah atau tambahkan peralatan satuan dari 9 kategori ke daftar integrasi 4 lapisan untuk menyusun brief teknis dan RFQ.'
                      : 'Load a reference skid blueprint below or toggle individual products across our 4 engineering layers to inspect interfaces and generate a downloadable Preliminary Engineering Brief.'}
                  </p>
                </div>
                <div className="text-xs font-mono text-sky-200 shrink-0">
                  ASME B31.3 · ISA-75.01 · API 520 · IEC 61439
                </div>
              </div>

              {/* 4 Reference Skid Blueprints */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
                {SKID_BLUEPRINTS.map((bp) => {
                  const isActive = activeBlueprintId === bp.id;
                  return (
                    <div
                      key={bp.id}
                      className={`rounded-lg border p-4 flex flex-col justify-between gap-3 transition-colors ${
                        isActive
                          ? 'bg-white/15 border-[#38BDF8]'
                          : 'bg-white/5 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-mono text-[#38BDF8]">{bp.keyStandards}</div>
                        <h3 className="font-display text-sm font-bold text-white leading-snug">
                          {bp.name[siteLang]}
                        </h3>
                        <p className="text-xs text-slate-200 leading-relaxed">{bp.summary[siteLang]}</p>
                      </div>
                      <div className="pt-2 border-t border-white/10 space-y-2">
                        <div className="text-[11px] text-slate-300 leading-snug">
                          <span className="font-semibold text-white">
                            {isId ? 'Kontrol: ' : 'Control: '}
                          </span>
                          {bp.controlArchitecture[siteLang]}
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={() => applyBlueprint(bp.id)}
                            className={`w-full px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                              isActive
                                ? 'bg-[#38BDF8] text-[#101E3A]'
                                : 'bg-white/10 text-white hover:bg-white/20'
                            }`}
                          >
                            {isActive
                              ? isId
                                ? 'Blueprint Aktif di Builder'
                                : 'Loaded in Skid Builder'
                              : isId
                              ? 'Muat ke Skid Builder'
                              : 'Load into Skid Builder'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openSystemDetail(bp.solutionId)}
                            className="w-full text-center text-[11px] font-semibold text-sky-200 hover:underline py-0.5"
                          >
                            {isId ? 'Lihat Detail Solusi Sistem ->' : 'Open System Solution Detail ->'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Interactive 4-Layer Skid Spec Stack Summary */}
              <div className="bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 rounded-lg p-4 sm:p-5 space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#101E3A] dark:text-white">
                      <Layers className="w-4 h-4 text-[#1686C8]" />
                      <span>
                        {isId
                          ? `Susunan Paket Skid Aktif (${selectedSkidItems.length} komponen lintas 4 lapisan)`
                          : `Active Skid Integration Stack (${selectedSkidItems.length} equipment lines across 4 layers)`}
                      </span>
                    </div>
                    {selectedSkidItems.length === 0 ? (
                      <p className="mt-1 text-xs text-[#526477] dark:text-slate-400">
                        {isId
                          ? 'Muat blueprint di atas atau klik "+ Skid" pada item produk mana pun untuk merangkai paket skid Anda.'
                          : 'Load a blueprint above or click "+ Skid" on any product card to assemble a modular skid.'}
                      </p>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {selectedSkidItems.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleProductInSkid(item.id)}
                            title={isId ? 'Klik untuk menghapus dari skid' : 'Click to remove from skid'}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded border border-[#DCE4EE] dark:border-slate-700 bg-[#F6F9FC] dark:bg-slate-950 text-[#101E3A] dark:text-slate-200 hover:border-red-400"
                          >
                            <span className="font-mono text-[#1686C8]">L{item.skidLayer}</span>
                            <span>{item.name[siteLang]}</span>
                            <span className="text-slate-400">×</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {selectedSkidItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkidIds([]);
                          setActiveBlueprintId(null);
                        }}
                        className="px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#526477] dark:text-slate-300 hover:bg-[#F6F9FC]"
                      >
                        {isId ? 'Kosongkan' : 'Clear'}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={selectedSkidItems.length === 0}
                      onClick={() => setBriefOpen(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg border border-[#1686C8] text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#1686C8]/10 disabled:opacity-50"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isId ? 'Buat Engineering Brief' : 'Generate Engineering Brief'}
                    </button>
                    <button
                      type="button"
                      disabled={selectedSkidItems.length === 0}
                      onClick={handleLaunchSkidConsultation}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] disabled:opacity-50 transition-colors"
                    >
                      {isId ? 'Konsultasi Skid di PALAPA' : 'Consult Mr. Palapa on Skid'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================================================================ */}
        {/* SHARED FOOTER TOOLKIT: SIZING CALCULATORS & REPORT STUDIO        */}
        {/* ================================================================ */}
        <section className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              {isId ? 'PERANGKAT PENDUKUNG SELEKSI & KELAYAKAN' : 'EQUIPMENT SIZING & FEASIBILITY TOOLS'}
            </div>
            <h2 className="font-display text-base font-bold text-[#101E3A] dark:text-white">
              {isId
                ? 'Hitung Pompa, Kompresor, Control Valve, PSV, Heat Exchanger, Beban Skid & ROI/TCO'
                : 'Size Pumps, Compressors, Control Valves, PSVs, Heat Exchangers, Skid Loads & ROI/TCO'}
            </h2>
            <p className="text-xs text-[#526477] dark:text-slate-400">
              {isId
                ? 'Validasi parameter teknik multi-peralatan dan kelayakan finansial sebelum pengadaan peralatan maupun fabrikasi paket sistem.'
                : 'Validate engineering sizing inputs and lifecycle TCO/ROI before issuing procurement RFQs or fabricating integrated systems.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenCalculator()}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              {isId ? 'Kalkulator & ROI' : 'Engineering & ROI'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('reports')}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-700 text-[#101E3A] dark:text-slate-200 hover:border-[#1686C8] transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#1686C8]" />
              {isId ? 'Studio Laporan PDF' : 'Report Studio'}
            </button>
          </div>
        </section>
      </div>

      {/* Commercial RFQ Modal */}
      <ProductsRfqModal
        siteLang={siteLang}
        target={rfqTarget}
        onClose={() => setRfqTarget(null)}
        onLaunchConsultation={onStartConsultation}
      />

      {/* Preliminary 4-Layer Skid Engineering Brief Modal */}
      <SkidBriefModal
        siteLang={siteLang}
        open={briefOpen}
        selectedProducts={selectedSkidItems}
        activeBlueprint={activeBlueprint}
        onClose={() => setBriefOpen(false)}
        onOpenRfq={(target) => setRfqTarget(target)}
        onLaunchAiReview={(briefMarkdown) =>
          onStartConsultation({
            serviceId: 'engineering-solutions',
            promptTitle: activeBlueprint
              ? `Engineering Review: ${activeBlueprint.name[siteLang]}`
              : 'Preliminary Skid Integration Brief Review',
            promptSummary: briefMarkdown,
          })
        }
      />
    </div>
  );
};
