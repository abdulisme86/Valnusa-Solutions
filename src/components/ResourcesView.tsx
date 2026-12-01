import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Cpu,
  FileSearch,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  INSIGHTS_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  TECHNOLOGIES_CATALOG,
  TECHNOLOGY_CATEGORIES,
} from '../data/valnusaContent';
import {
  PALAPA_PLATFORM_URL,
  type AssessmentType,
  type KnowledgeCategoryId,
  type SiteLanguage,
  type TechnologyCategoryId,
  type WorkspaceTab,
} from '../types/vtba';
import type { ProductsHubTab } from './HomepageView';
import type { ProductsInitialFocus } from './ProductsCatalogView';

export type ResourcesSectionTab = 'all' | 'technologies' | 'insights' | 'case-studies';

interface ResourcesViewProps {
  siteLang: SiteLanguage;
  initialSection?: ResourcesSectionTab;
  selectedArticleId?: string | null;
  onSelectArticle?: (articleId: string | null) => void;
  onNavigateTab: (
    tab: WorkspaceTab,
    opts?: {
      calculatorType?: AssessmentType;
      productsFocus?: ProductsInitialFocus | null;
      hubTab?: ProductsHubTab;
      technologyCategoryId?: TechnologyCategoryId;
      technologyId?: string;
      articleId?: string | null;
    }
  ) => void;
}

const TECH_CATEGORY_ICONS: Record<
  TechnologyCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  'condition-monitoring': Activity,
  'predictive-ai-analytics': Cpu,
  'industrial-iot-digitalization': Network,
  'smart-automation-control': Settings2,
};

export const ResourcesView: React.FC<ResourcesViewProps> = ({
  siteLang,
  initialSection = 'all',
  selectedArticleId = null,
  onSelectArticle,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [internalSection, setInternalSection] = useState<ResourcesSectionTab>(initialSection);
  const activeSection = initialSection !== 'all' ? initialSection : internalSection;

  const [internalArticleId, setInternalArticleId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'all' | KnowledgeCategoryId>('all');
  const [selectedTechCat, setSelectedTechCat] = useState<'all' | TechnologyCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeArticleId =
    selectedArticleId !== undefined ? selectedArticleId : internalArticleId;
  const setActiveArticleId = (id: string | null) => {
    if (onSelectArticle) onSelectArticle(id);
    else setInternalArticleId(id);
  };

  const activeArticle = activeArticleId
    ? INSIGHTS_ARTICLES.find((a) => a.id === activeArticleId) || null
    : null;

  const insightCategories = useMemo(
    () => KNOWLEDGE_CATEGORIES.filter((c) => c.id !== 'research-case-studies'),
    []
  );

  const filteredInsights = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INSIGHTS_ARTICLES.filter((art) => {
      if (art.categoryId === 'research-case-studies') return false;
      if (selectedCategory !== 'all' && art.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        art.title[siteLang].toLowerCase().includes(q) ||
        art.summary[siteLang].toLowerCase().includes(q) ||
        art.category[siteLang].toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery, siteLang]);

  const caseStudyItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INSIGHTS_ARTICLES.filter((art) => {
      if (art.categoryId !== 'research-case-studies') return false;
      if (!q) return true;
      return (
        art.title[siteLang].toLowerCase().includes(q) ||
        art.summary[siteLang].toLowerCase().includes(q)
      );
    });
  }, [searchQuery, siteLang]);

  const filteredTechnologies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TECHNOLOGIES_CATALOG.filter((tech) => {
      if (selectedTechCat !== 'all' && tech.categoryId !== selectedTechCat) return false;
      if (!q) return true;
      return (
        tech.title[siteLang].toLowerCase().includes(q) ||
        tech.overview[siteLang].toLowerCase().includes(q)
      );
    });
  }, [selectedTechCat, searchQuery, siteLang]);

  const handleSelectResourceTab = (section: ResourcesSectionTab) => {
    setInternalSection(section);
    setActiveArticleId(null);
    if (section === 'all') onNavigateTab('calculators');
    else if (section === 'technologies') onNavigateTab('technologies');
    else if (section === 'insights') onNavigateTab('insights');
    else if (section === 'case-studies') onNavigateTab('insights');
  };

  if (activeArticle) {
    const isCaseStudy = activeArticle.categoryId === 'research-case-studies';
    return (
      <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
          <button
            type="button"
            onClick={() => setActiveArticleId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline min-h-[40px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {isCaseStudy
              ? isId
                ? 'Kembali ke Studi Kasus'
                : 'Back to Case Studies'
              : isId
              ? 'Kembali ke Wawasan Teknis'
              : 'Back to Insights'}
          </button>

          <article className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 sm:p-10 space-y-6">
            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#1686C8] dark:text-[#38BDF8]">
                {activeArticle.category[siteLang]} · {activeArticle.readTime} ·{' '}
                {activeArticle.publishedDate}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white leading-tight">
                {activeArticle.title[siteLang]}
              </h1>
              <p className="text-sm sm:text-base text-[#526477] dark:text-slate-300 leading-relaxed">
                {activeArticle.summary[siteLang]}
              </p>
            </div>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#334155] dark:text-slate-200 leading-relaxed">
              {activeArticle.body[siteLang].map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="rounded-lg bg-[#F6F9FC] dark:bg-slate-950 border border-[#DCE4EE] dark:border-slate-800 p-5 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#101E3A] dark:text-white">
                {isId ? 'Poin Kunci Rekayasa' : 'Key Engineering Takeaways'}
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300">
                {activeArticle.keyTakeaways[siteLang].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1686C8] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <a
                href={PALAPA_PLATFORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                {isId ? 'Diskusikan Topik Ini di PALAPA' : 'Discuss This Topic in PALAPA'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onNavigateTab('calculators')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
              >
                <Calculator className="w-3.5 h-3.5" />
                {isId ? 'Buka Engineering & ROI Calculators' : 'Open Engineering & ROI Calculators'}
              </button>
            </div>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F6F9FC] dark:bg-[#070D19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Top Resources Header + Segmented Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#DCE4EE] dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8]">
              <BookOpen className="w-4 h-4" />
              <span>VALNUSA RESOURCES</span>
            </div>
            <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#101E3A] dark:text-white">
              {activeSection === 'technologies'
                ? isId
                  ? 'Teknologi Industri & Kapabilitas Digital'
                  : 'Industrial Technologies'
                : activeSection === 'insights'
                ? isId
                  ? 'Wawasan Teknis & Standar Rekayasa'
                  : 'Technical Insights'
                : activeSection === 'case-studies'
                ? isId
                  ? 'Studi Kasus & Metodologi Aplikasi'
                  : 'Engineering Case Studies'
                : isId
                ? 'Pusat Sumber Daya VALNUSA'
                : 'Resources Hub — Technologies, Insights & Case Studies'}
            </h1>
            <p className="mt-1.5 text-sm text-[#526477] dark:text-slate-300 max-w-2xl">
              {isId
                ? 'Akses terstruktur menuju spesifikasi teknologi condition monitoring & IIoT, artikel rekayasa, serta kerangka studi kasus lapangan.'
                : 'Explore industrial technologies, reliability & engineering insights, and structured application case methodologies.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('calculators')}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold rounded-lg bg-[#101E3A] text-white hover:bg-[#1686C8] transition-colors whitespace-nowrap self-start"
          >
            <Calculator className="w-4 h-4" />
            {isId ? 'Kalkulator Teknik & ROI' : 'Engineering & ROI Calculators'}
          </button>
        </div>

        {/* Sub-Navigation Filter Bar + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-lg"
            role="tablist"
            aria-label={isId ? 'Kategori Sumber Daya' : 'Resource Sections'}
          >
            {(
              [
                { id: 'all', en: 'All Resources', idLabel: 'Semua Sumber Daya' },
                { id: 'technologies', en: 'Technologies', idLabel: 'Teknologi' },
                { id: 'insights', en: 'Insights', idLabel: 'Wawasan' },
                { id: 'case-studies', en: 'Case Studies', idLabel: 'Studi Kasus' },
              ] as const
            ).map((tabItem) => (
              <button
                key={tabItem.id}
                type="button"
                role="tab"
                aria-selected={activeSection === tabItem.id}
                onClick={() => handleSelectResourceTab(tabItem.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  activeSection === tabItem.id
                    ? 'bg-[#101E3A] text-white dark:bg-[#1686C8]'
                    : 'text-[#526477] dark:text-slate-300 hover:text-[#101E3A] dark:hover:text-white'
                }`}
              >
                {isId ? tabItem.idLabel : tabItem.en}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isId
                  ? 'Cari teknologi, artikel, studi kasus...'
                  : 'Search technologies, insights, cases...'
              }
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-[#DCE4EE] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#101E3A] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1686C8]"
            />
          </div>
        </div>

        {/* SECTION 1: TECHNOLOGIES */}
        {(activeSection === 'all' || activeSection === 'technologies') && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8]" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Teknologi Industri' : 'Industrial Technologies'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedTechCat('all')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                    selectedTechCat === 'all'
                      ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                      : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
                  }`}
                >
                  {isId ? 'Semua (4 Domain)' : 'All (4 Domains)'}
                </button>
                {TECHNOLOGY_CATEGORIES.map((tc) => (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => setSelectedTechCat(tc.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                      selectedTechCat === tc.id
                        ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                        : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
                    }`}
                  >
                    {tc.name[siteLang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredTechnologies.map((tech) => {
                const Icon = TECH_CATEGORY_ICONS[tech.categoryId] || Cpu;
                return (
                  <div
                    key={tech.id}
                    className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                          {TECHNOLOGY_CATEGORIES.find((c) => c.id === tech.categoryId)?.name[
                            siteLang
                          ] || 'Technology'}
                        </span>
                        <Icon className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8]" />
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white">
                        {tech.title[siteLang]}
                      </h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                        {tech.overview[siteLang]}
                      </p>
                      <ul className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                        {tech.keyCapabilities[siteLang].slice(0, 3).map((cap) => (
                          <li key={cap} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateTab('products', {
                            hubTab: 'technologies',
                            technologyCategoryId: tech.categoryId,
                            technologyId: tech.id,
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                      >
                        {isId ? 'Lihat Spesifikasi 8-Bagian' : 'Open 8-Section Spec'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={PALAPA_PLATFORM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                      >
                        <span>PALAPA</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION 2: INSIGHTS */}
        {(activeSection === 'all' || activeSection === 'insights') && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8]" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#101E3A] dark:text-white">
                  {isId ? 'Wawasan Teknis & Keandalan' : 'Technical Insights & Engineering Guides'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                    selectedCategory === 'all'
                      ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                      : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
                  }`}
                >
                  {isId ? 'Semua Topik' : 'All Topics'}
                </button>
                {insightCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                      selectedCategory === cat.id
                        ? 'bg-[#101E3A] text-white border-[#101E3A] dark:bg-[#1686C8]'
                        : 'bg-white dark:bg-slate-900 border-[#DCE4EE] dark:border-slate-800 text-[#526477] dark:text-slate-300'
                    }`}
                  >
                    {cat.name[siteLang]}
                  </button>
                ))}
              </div>
            </div>

            {filteredInsights.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 text-sm text-[#526477] dark:text-slate-300">
                {isId
                  ? 'Tidak ada artikel yang cocok dengan kata kunci pencarian Anda.'
                  : 'No technical insights matched your current search filter.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredInsights.map((art) => (
                  <article
                    key={art.id}
                    className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                        {art.category[siteLang]} · {art.readTime}
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-[#101E3A] dark:text-white leading-snug">
                        {art.title[siteLang]}
                      </h3>
                      <p className="mt-2 text-xs text-[#526477] dark:text-slate-300 leading-relaxed">
                        {art.summary[siteLang]}
                      </p>
                      <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                        {art.keyTakeaways[siteLang].map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-[#38BDF8] shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveArticleId(art.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                      >
                        {isId ? 'Baca Lengkap' : 'Read Full Guide'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <a
                        href={PALAPA_PLATFORM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                      >
                        <span>PALAPA</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SECTION 3: CASE STUDIES */}
        {(activeSection === 'all' || activeSection === 'case-studies') && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-[#1686C8] dark:text-[#38BDF8]" />
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#101E3A] dark:text-white">
                {isId
                  ? 'Studi Kasus & Metodologi Aplikasi'
                  : 'Reference Case Studies & Analytical Methodologies'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {caseStudyItems.map((cs) => (
                <article
                  key={cs.id}
                  className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] font-semibold text-[#1686C8] dark:text-[#38BDF8]">
                      {cs.category[siteLang]} · {cs.publishedDate} · {cs.readTime}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#101E3A] dark:text-white leading-snug">
                      {cs.title[siteLang]}
                    </h3>
                    <p className="mt-2 text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                      {cs.summary[siteLang]}
                    </p>
                    <ul className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-[#526477] dark:text-slate-400">
                      {cs.keyTakeaways[siteLang].map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1686C8] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveArticleId(cs.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                    >
                      {isId ? 'Buka Kerangka Studi Kasus' : 'Open Case Methodology'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateTab('calculators')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                    >
                      <Calculator className="w-3.5 h-3.5 text-[#1686C8]" />
                      {isId ? 'Uji Parameter' : 'Model Parameters'}
                    </button>
                  </div>
                </article>
              ))}

              {/* Honest Transparency Card */}
              <div className="bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#EAF4FB] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8] flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#101E3A] dark:text-white">
                    {isId
                      ? 'Dokumentasi & Evaluasi Fasilitas Aktual Anda'
                      : 'Verify With Your Actual Facility Parameters'}
                  </h3>
                  <p className="text-sm text-[#526477] dark:text-slate-300 leading-relaxed">
                    {isId
                      ? 'Kerangka studi kasus di atas bersifat metodologis dan tidak mengklaim data klien fiktif. Gunakan Kalkulator Teknik & ROI atau VALNUSA Workspace untuk menganalisis parameter aktual pabrik Anda secara terukur.'
                      : 'Reference case briefs illustrate VALNUSA engineering methodology without fabricated client metrics. Use the deterministic Engineering & ROI Calculators or VALNUSA Workspace to evaluate your actual facility data.'}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigateTab('insights')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1686C8] dark:text-[#38BDF8] hover:underline"
                  >
                    {isId ? 'Lihat Halaman Proyek' : 'View Projects Framework'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('contact')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101E3A] dark:text-slate-200 hover:text-[#1686C8]"
                  >
                    {isId ? 'Hubungi Tim Rekayasa' : 'Contact Engineering Team'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
