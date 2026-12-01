import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, Sparkles, User as UserIcon, X } from 'lucide-react';
import { INDIVIDUAL_CATEGORIES } from '../data/productsCatalog';
import {
  INDUSTRY_DETAILS,
  SOLUTION_PILLARS,
  TECHNOLOGY_CATEGORIES,
} from '../data/valnusaContent';
import type { ProductsHubTab } from './HomepageView';
import type { ProductsInitialFocus } from './ProductsCatalogView';
import { ValnusaBrandMark } from './ValnusaBrandMark';
import {
  PALAPA_PLATFORM_URL,
  type AccessTier,
  type AssessmentType,
  type IndustrySlug,
  type SiteLanguage,
  type SolutionId,
  type TechnologyCategoryId,
  type WorkspaceSectionId,
  type WorkspaceTab,
} from '../types/vtba';

interface NavCopyShape {
  home: string;
  about: string;
  solutions: string;
  industries: string;
  productsAndTech: string;
  knowledgeCenter: string;
  contactPartnership: string;
  workspace: string;
  consultation: string;
  myConsultations: string;
  myReports: string;
  resources: string;
  internal: string;
  signIn: string;
  signOut: string;
}

interface MobileFullScreenNavProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: WorkspaceTab;
  activeSolutionId?: SolutionId | null;
  activeIndustrySlug?: IndustrySlug | null;
  activeWorkspaceSection?: WorkspaceSectionId;
  productsFocus: ProductsInitialFocus | null;
  initialCalculatorType?: AssessmentType;
  siteLang: SiteLanguage;
  darkMode: boolean;
  accessTier: AccessTier;
  isAuthenticated: boolean;
  userEmail?: string | null;
  navCopy: NavCopyShape;
  onNavigateTab: (
    tab: WorkspaceTab,
    opts?: {
      calculatorType?: AssessmentType;
      productsFocus?: ProductsInitialFocus | null;
      hubTab?: ProductsHubTab;
      technologyCategoryId?: TechnologyCategoryId;
      solutionId?: SolutionId | null;
      industrySlug?: IndustrySlug | null;
      workspaceSection?: WorkspaceSectionId;
    }
  ) => void;
  onToggleSiteLang: (lang: SiteLanguage) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

type Level1SectionKey = 'solutions' | 'industries' | 'products' | 'workspace' | null;
type Level2ProductsKey = 'individual' | 'technologies' | null;

const CALCULATOR_SUBMENU: {
  type: AssessmentType;
  en: string;
  id: string;
}[] = [
  { type: 'pump_hydraulics', en: 'Pump Hydraulics & NPSH', id: 'Hidraulik Pompa & NPSH' },
  { type: 'compressor_air', en: 'Compressor & Compressed Air', id: 'Kompresor & Udara Tekan' },
  { type: 'control_valve', en: 'Control Valve Cv Sizing', id: 'Sizing Cv Control Valve' },
  { type: 'psv_relief', en: 'PSV & Pressure Relief', id: 'PSV & Proteksi Tekanan' },
  { type: 'heat_exchanger', en: 'Heat Exchanger Thermal Duty', id: 'Beban Termal Heat Exchanger' },
  { type: 'universal_equipment', en: 'Universal Equipment Health', id: 'Evaluasi Kondisi Peralatan' },
  { type: 'roi_tco', en: 'Investment ROI & TCO Model', id: 'Model ROI & TCO Investasi' },
];

export const MobileFullScreenNav: React.FC<MobileFullScreenNavProps> = ({
  isOpen,
  onClose,
  activeTab,
  activeSolutionId,
  activeIndustrySlug,
  activeWorkspaceSection,
  productsFocus,
  initialCalculatorType,
  siteLang,
  darkMode,
  accessTier,
  isAuthenticated,
  userEmail,
  navCopy,
  onNavigateTab,
  onToggleSiteLang,
  onSignIn,
  onSignOut,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isId = siteLang === 'id';
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const [expandedLevel1, setExpandedLevel1] = useState<Level1SectionKey>(null);
  const [expandedProductsGroup, setExpandedProductsGroup] = useState<Level2ProductsKey>(null);
  const [expandedCalculators, setExpandedCalculators] = useState(false);

  const isSolutionsActive =
    activeTab === 'solutions' || activeTab === 'services' || activeTab === 'service-detail';
  const isIndustriesActive = activeTab === 'industries';
  const isProductsActive = activeTab === 'products' || activeTab === 'technologies';
  const isWorkspaceActive =
    activeTab === 'digital-workspace' ||
    activeTab === 'calculators' ||
    activeTab === 'reports' ||
    activeTab === 'cases' ||
    activeTab === 'internal';

  useEffect(() => {
    if (!isOpen) return;

    if (isSolutionsActive) {
      setExpandedLevel1('solutions');
    } else if (isIndustriesActive) {
      setExpandedLevel1('industries');
    } else if (isProductsActive) {
      setExpandedLevel1('products');
      if (productsFocus?.individualCategoryId || productsFocus?.section === 'individual') {
        setExpandedProductsGroup('individual');
      } else if (activeTab === 'technologies') {
        setExpandedProductsGroup('technologies');
      }
    } else if (isWorkspaceActive) {
      setExpandedLevel1('workspace');
      setExpandedCalculators(activeTab === 'calculators' || activeWorkspaceSection === 'calculators');
    }

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 40);

    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    activeTab,
    productsFocus,
    activeWorkspaceSection,
    isSolutionsActive,
    isIndustriesActive,
    isProductsActive,
    isWorkspaceActive,
  ]);

  const submenuMotion = {
    initial: prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4 },
    animate: { opacity: 1, y: 0 },
    exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 },
    transition: { duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] as const },
  };

  const leafButtonClass = (active: boolean) =>
    `w-full text-left flex items-center justify-between px-3 py-3 min-h-[48px] text-base font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] ${
      active
        ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#1686C8] dark:text-[#38BDF8]'
        : 'text-[#101E3A] dark:text-slate-100 hover:bg-[#EAF4FB]/70 dark:hover:bg-slate-900'
    }`;

  const parentLabelClass = (active: boolean) =>
    `flex-1 text-left px-3 py-3 min-h-[48px] text-base font-semibold rounded-lg transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] ${
      active
        ? 'text-[#1686C8] dark:text-[#38BDF8]'
        : 'text-[#101E3A] dark:text-slate-100 hover:bg-[#EAF4FB]/70 dark:hover:bg-slate-900'
    }`;

  const chevronToggleClass = (expanded: boolean) =>
    `inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] ${
      expanded
        ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#1686C8] dark:text-[#38BDF8]'
        : 'text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/70 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white'
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="mobile-fullscreen-nav"
          id="mobile-fullscreen-nav"
          role="dialog"
          aria-modal="true"
          aria-label={isId ? 'Menu Navigasi Utama' : 'Primary Navigation Menu'}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="xl:hidden fixed inset-0 z-50 w-screen h-[100dvh] min-h-screen flex flex-col bg-white dark:bg-[#070D19] text-[#101E3A] dark:text-slate-100 overflow-x-hidden"
        >
          {/* Fixed Overlay Header: Official VALNUSA Logo + Top-Right Close (X) */}
          <div className="h-16 px-4 sm:px-6 border-b border-[#DCE4EE] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-[#070D19]">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateTab('home');
              }}
              className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] rounded-md py-1"
              aria-label="VALNUSA — Powered by Excellence Home"
            >
              <ValnusaBrandMark variant={darkMode ? 'footer' : 'header'} compact />
            </a>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[#DCE4EE] dark:border-slate-800 text-[#101E3A] dark:text-slate-100 hover:bg-[#EAF4FB] dark:hover:bg-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8]"
              aria-label={isId ? 'Tutup menu navigasi' : 'Close navigation menu'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Vertically Scrollable Menu Container */}
          <motion.nav
            aria-label={isId ? 'Navigasi Mobile' : 'Mobile Navigation'}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 sm:px-6 py-5"
          >
            <div className="max-w-xl mx-auto space-y-2 pb-10">
              {/* 1. Home */}
              <button
                type="button"
                onClick={() => onNavigateTab('home')}
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={leafButtonClass(activeTab === 'home')}
              >
                <span>{navCopy.home}</span>
              </button>

              {/* 2. About Us */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('about')}
                  aria-current={activeTab === 'about' ? 'page' : undefined}
                  className={leafButtonClass(activeTab === 'about')}
                >
                  <span>{navCopy.about}</span>
                </button>
              </div>

              {/* 3. Solutions (Expandable to 6 Core Pillars) */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('solutions', { solutionId: null })}
                    aria-current={activeTab === 'solutions' && !activeSolutionId ? 'page' : undefined}
                    className={parentLabelClass(isSolutionsActive)}
                  >
                    <span>{navCopy.solutions}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedLevel1((prev) => (prev === 'solutions' ? null : 'solutions'))
                    }
                    aria-expanded={expandedLevel1 === 'solutions'}
                    aria-controls="mobile-submenu-solutions"
                    aria-label={
                      expandedLevel1 === 'solutions'
                        ? isId
                          ? 'Ciutkan submenu Solusi'
                          : 'Collapse Solutions submenu'
                        : isId
                        ? 'Bentangkan submenu Solusi'
                        : 'Expand Solutions submenu'
                    }
                    className={chevronToggleClass(expandedLevel1 === 'solutions')}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedLevel1 === 'solutions' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expandedLevel1 === 'solutions' && (
                    <motion.div
                      id="mobile-submenu-solutions"
                      {...submenuMotion}
                      className="pl-4 pb-2 pt-1 space-y-1 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigateTab('solutions', { solutionId: null })}
                        className={`w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                          activeTab === 'solutions' && !activeSolutionId
                            ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#1686C8] dark:text-[#38BDF8] font-semibold'
                            : 'text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900'
                        }`}
                      >
                        {isId ? 'Semua 6 Pilar Solusi' : 'All 6 Solution Pillars'}
                      </button>

                      {SOLUTION_PILLARS.map((sol) => {
                        const isCur = activeTab === 'solutions' && activeSolutionId === sol.id;
                        return (
                          <button
                            key={sol.id}
                            type="button"
                            onClick={() => onNavigateTab('solutions', { solutionId: sol.id })}
                            className={`w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                              isCur
                                ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#101E3A] dark:text-white font-semibold'
                                : 'text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white'
                            }`}
                          >
                            {sol.indexLabel} · {sol.title[siteLang]}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 4. Industries (Expandable to 8 Industry Sectors) */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('industries', { industrySlug: null })}
                    aria-current={activeTab === 'industries' && !activeIndustrySlug ? 'page' : undefined}
                    className={parentLabelClass(isIndustriesActive)}
                  >
                    <span>{navCopy.industries}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedLevel1((prev) => (prev === 'industries' ? null : 'industries'))
                    }
                    aria-expanded={expandedLevel1 === 'industries'}
                    aria-controls="mobile-submenu-industries"
                    aria-label={
                      expandedLevel1 === 'industries'
                        ? isId
                          ? 'Ciutkan submenu Industri'
                          : 'Collapse Industries submenu'
                        : isId
                        ? 'Bentangkan submenu Industri'
                        : 'Expand Industries submenu'
                    }
                    className={chevronToggleClass(expandedLevel1 === 'industries')}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedLevel1 === 'industries' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expandedLevel1 === 'industries' && (
                    <motion.div
                      id="mobile-submenu-industries"
                      {...submenuMotion}
                      className="pl-4 pb-2 pt-1 space-y-1 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigateTab('industries', { industrySlug: null })}
                        className={`w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                          activeTab === 'industries' && !activeIndustrySlug
                            ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#1686C8] dark:text-[#38BDF8] font-semibold'
                            : 'text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900'
                        }`}
                      >
                        {isId ? 'Semua 8 Sektor Industri' : 'All 8 Industry Sectors'}
                      </button>

                      {INDUSTRY_DETAILS.map((ind) => {
                        const isCur =
                          activeTab === 'industries' && activeIndustrySlug === ind.slug;
                        return (
                          <button
                            key={ind.slug}
                            type="button"
                            onClick={() =>
                              onNavigateTab('industries', { industrySlug: ind.slug })
                            }
                            className={`w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm transition-colors ${
                              isCur
                                ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#101E3A] dark:text-white font-semibold'
                                : 'text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white'
                            }`}
                          >
                            {ind.name[siteLang]}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 5. Products & Technologies (3-Way Hierarchy) */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab('products', { hubTab: 'overview', productsFocus: null })
                    }
                    className={parentLabelClass(isProductsActive)}
                  >
                    <span>{navCopy.productsAndTech}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedLevel1((prev) => (prev === 'products' ? null : 'products'))
                    }
                    aria-expanded={expandedLevel1 === 'products'}
                    aria-controls="mobile-submenu-products"
                    aria-label={
                      expandedLevel1 === 'products'
                        ? isId
                          ? 'Ciutkan submenu Produk & Teknologi'
                          : 'Collapse Products & Technologies submenu'
                        : isId
                        ? 'Bentangkan submenu Produk & Teknologi'
                        : 'Expand Products & Technologies submenu'
                    }
                    className={chevronToggleClass(expandedLevel1 === 'products')}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedLevel1 === 'products' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expandedLevel1 === 'products' && (
                    <motion.div
                      id="mobile-submenu-products"
                      {...submenuMotion}
                      className="pl-4 pb-2 pt-1 space-y-1.5 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('products', { hubTab: 'overview', productsFocus: null })
                        }
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                      >
                        {isId
                          ? 'Ringkasan Produk, Teknologi & Solusi'
                          : 'Products, Tech & Solutions Hub'}
                      </button>

                      {/* A. Individual Products (9 Categories) */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateTab('products', {
                                hubTab: 'products',
                                productsFocus: { section: 'individual' },
                              })
                            }
                            className="flex-1 text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-[#101E3A] dark:text-slate-200 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                          >
                            {isId
                              ? 'A. Produk Industri (9 Kategori)'
                              : 'A. Industrial Products (9 Categories)'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProductsGroup((prev) =>
                                prev === 'individual' ? null : 'individual'
                              )
                            }
                            aria-expanded={expandedProductsGroup === 'individual'}
                            className={chevronToggleClass(expandedProductsGroup === 'individual')}
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                expandedProductsGroup === 'individual' ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {expandedProductsGroup === 'individual' && (
                            <motion.div
                              {...submenuMotion}
                              className="pl-3.5 pt-1 pb-1.5 space-y-0.5 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                            >
                              {INDIVIDUAL_CATEGORIES.map((cat) => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() =>
                                    onNavigateTab('products', {
                                      hubTab: 'products',
                                      productsFocus: { individualCategoryId: cat.id },
                                    })
                                  }
                                  className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                                >
                                  {cat.name[siteLang]}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* B. Industrial Technologies (4 Categories) */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateTab('products', { hubTab: 'technologies' })
                            }
                            className="flex-1 text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold text-[#101E3A] dark:text-slate-200 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                          >
                            {isId
                              ? 'B. Teknologi Industri (4 Kategori)'
                              : 'B. Industrial Technologies (4 Categories)'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedProductsGroup((prev) =>
                                prev === 'technologies' ? null : 'technologies'
                              )
                            }
                            aria-expanded={expandedProductsGroup === 'technologies'}
                            className={chevronToggleClass(expandedProductsGroup === 'technologies')}
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                expandedProductsGroup === 'technologies' ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {expandedProductsGroup === 'technologies' && (
                            <motion.div
                              {...submenuMotion}
                              className="pl-3.5 pt-1 pb-1.5 space-y-0.5 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                            >
                              {TECHNOLOGY_CATEGORIES.map((tCat) => (
                                <button
                                  key={tCat.id}
                                  type="button"
                                  onClick={() =>
                                    onNavigateTab('products', {
                                      hubTab: 'technologies',
                                      technologyCategoryId: tCat.id,
                                    })
                                  }
                                  className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                                >
                                  {tCat.name[siteLang]}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* C. Integrated Engineering Solutions & Skid Workbench */}
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('products', { hubTab: 'integrated' })
                        }
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId
                          ? 'C. Solusi Rekayasa Terintegrasi'
                          : 'C. Integrated Engineering Solutions'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('products', {
                            hubTab: 'products',
                            productsFocus: { section: 'skid-builder' },
                          })
                        }
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId
                          ? 'Workbench Integrasi Skid 4-Lapisan'
                          : '4-Layer Skid Integration Workbench'}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 6. Knowledge Center */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('insights')}
                  aria-current={activeTab === 'insights' ? 'page' : undefined}
                  className={leafButtonClass(activeTab === 'insights')}
                >
                  <span>{navCopy.knowledgeCenter}</span>
                </button>
              </div>

              {/* 7. Contact & Partnership */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('contact')}
                  aria-current={activeTab === 'contact' ? 'page' : undefined}
                  className={leafButtonClass(activeTab === 'contact')}
                >
                  <span>{navCopy.contactPartnership}</span>
                </button>
              </div>

              {/* 8. VALNUSA Workspace & Tools */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab('digital-workspace', { workspaceSection: 'dashboard' })
                    }
                    className={parentLabelClass(isWorkspaceActive)}
                  >
                    <span>VALNUSA Workspace</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedLevel1((prev) => (prev === 'workspace' ? null : 'workspace'))
                    }
                    aria-expanded={expandedLevel1 === 'workspace'}
                    aria-controls="mobile-submenu-workspace"
                    className={chevronToggleClass(expandedLevel1 === 'workspace')}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expandedLevel1 === 'workspace' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {expandedLevel1 === 'workspace' && (
                    <motion.div
                      id="mobile-submenu-workspace"
                      {...submenuMotion}
                      className="pl-4 pb-2 pt-1 space-y-1 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'dashboard' })
                        }
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#1686C8] dark:text-[#38BDF8] hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                      >
                        {isId ? 'Dashboard Enterprise' : 'Enterprise Dashboard'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'organizations' })
                        }
                        className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId ? 'Organisasi & Klien' : 'Organization / Customer'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'plants' })
                        }
                        className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId ? 'Pabrik & Fasilitas' : 'Plant / Facility'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'assets' })
                        }
                        className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId ? 'Register Aset Industri' : 'Asset Register'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'operational-data' })
                        }
                        className="w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                      >
                        {isId ? 'Data Operasional & Dokumen' : 'Operational Data & Docs'}
                      </button>

                      {/* Calculators with 7 sub-calculators */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigateTab('calculators')}
                            className="flex-1 text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white"
                          >
                            {navCopy.resources}
                          </button>
                          <button
                            type="button"
                            onClick={() => setExpandedCalculators((prev) => !prev)}
                            aria-expanded={expandedCalculators}
                            className={chevronToggleClass(expandedCalculators)}
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform duration-200 ${
                                expandedCalculators ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {expandedCalculators && (
                            <motion.div
                              {...submenuMotion}
                              className="pl-3.5 pt-1 pb-1.5 space-y-0.5 border-l border-[#DCE4EE] dark:border-slate-800 ml-3"
                            >
                              {CALCULATOR_SUBMENU.map((calc) => {
                                const isCalcActive =
                                  activeTab === 'calculators' &&
                                  initialCalculatorType === calc.type;
                                return (
                                  <button
                                    key={calc.type}
                                    type="button"
                                    onClick={() =>
                                      onNavigateTab('calculators', {
                                        calculatorType: calc.type,
                                      })
                                    }
                                    className={`w-full text-left block px-3 py-2 min-h-[44px] rounded-lg text-[13px] transition-colors ${
                                      isCalcActive
                                        ? 'bg-[#EAF4FB] dark:bg-slate-900 text-[#101E3A] dark:text-white font-semibold'
                                        : 'text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900 hover:text-[#101E3A] dark:hover:text-white'
                                    }`}
                                  >
                                    {isId ? calc.id : calc.en}
                                  </button>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigateTab('reports')}
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                      >
                        {navCopy.myReports}
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigateTab('cases')}
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                      >
                        {navCopy.myConsultations}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('digital-workspace', { workspaceSection: 'projects' })
                        }
                        className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                      >
                        {isId ? 'Proyek & Dokumen Rekayasa' : 'Projects & Engineering Docs'}
                      </button>

                      {accessTier === 'internal_verified' && (
                        <button
                          type="button"
                          onClick={() => onNavigateTab('internal')}
                          className="w-full text-left block px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#526477] dark:text-slate-300 hover:bg-[#EAF4FB]/60 dark:hover:bg-slate-900"
                        >
                          {navCopy.internal}
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Controls inside Overlay: Language EN|ID, Account & Open PALAPA CTA */}
              <div className="pt-5 mt-3 border-t border-[#DCE4EE] dark:border-slate-800 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3 px-2">
                  <span className="text-xs font-semibold text-[#526477] dark:text-slate-300">
                    {isId ? 'Bahasa' : 'Language'}
                  </span>
                  <div
                    className="inline-flex items-center rounded-lg border border-[#DCE4EE] dark:border-slate-800 p-0.5 bg-[#F6F9FC] dark:bg-slate-900"
                    role="group"
                    aria-label={isId ? 'Pilihan bahasa' : 'Language selection'}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSiteLang('en')}
                      className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors ${
                        siteLang === 'en'
                          ? 'bg-[#101E3A] text-white'
                          : 'text-[#526477] dark:text-slate-300 hover:text-[#101E3A] dark:hover:text-white'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSiteLang('id')}
                      className={`px-3.5 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors ${
                        siteLang === 'id'
                          ? 'bg-[#101E3A] text-white'
                          : 'text-[#526477] dark:text-slate-300 hover:text-[#101E3A] dark:hover:text-white'
                      }`}
                    >
                      ID
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 px-2">
                  <span className="text-xs font-semibold text-[#526477] dark:text-slate-300 truncate">
                    {isAuthenticated && userEmail ? userEmail : isId ? 'Akun' : 'Account'}
                  </span>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSignOut();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] dark:border-slate-800 text-[#101E3A] dark:text-slate-100 hover:bg-[#EAF4FB] dark:hover:bg-slate-900 transition-colors shrink-0"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#1686C8]" />
                      <span>{navCopy.signOut}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSignIn();
                      }}
                      className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] dark:border-slate-800 text-[#101E3A] dark:text-slate-100 hover:bg-[#EAF4FB] dark:hover:bg-slate-900 transition-colors shrink-0"
                    >
                      {navCopy.signIn}
                    </button>
                  )}
                </div>

                <a
                  href={PALAPA_PLATFORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] rounded-lg bg-[#1686C8] hover:bg-[#101E3A] text-white font-display text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isId ? 'Buka PALAPA · mr-palapa.ai.studio' : 'Open PALAPA · mr-palapa.ai.studio'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
