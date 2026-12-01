import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowUpRight,
  ChevronDown,
  FolderKanban,
  Menu,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AdvisoryConsole } from './components/AdvisoryConsole';
import {
  AboutUsView,
  ContactUsView,
  IndustriesView,
  ProductsTechnologiesHub,
  ProjectsInsightsView,
  ServicesOverviewView,
  SolutionsView,
  TechnologiesView,
} from './components/CorporateSectionsViews';
import { EngineeringCalculators } from './components/EngineeringCalculators';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomepageView, type ProductsHubTab } from './components/HomepageView';
import { InternalWorkspace } from './components/InternalWorkspace';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileFullScreenNav } from './components/MobileFullScreenNav';
import { MrPalapaAssistantPanel } from './components/MrPalapaAssistantPanel';
import { MrPalapaFloatingWidget } from './components/mr-palapa/MrPalapaFloatingWidget';
import type { ProductsInitialFocus } from './components/ProductsCatalogView';
import { ReportStudio } from './components/ReportStudio';
import { SavedCasesView } from './components/SavedCasesView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { ValnusaBrandMark } from './components/ValnusaBrandMark';
import { ValnusaWorkspaceView } from './components/ValnusaWorkspaceView';
import {
  INDUSTRY_DETAILS,
  PALAPA_DOMAINS,
  SITE_COPY,
  SOLUTION_PILLARS,
} from './data/valnusaContent';
import {
  fetchOrganizationOverview,
  fetchPalapaHealth,
  listEnterpriseOrganizations,
  seedEnterpriseDemoWorkspace,
  type PalapaHealthStatus,
} from './lib/enterpriseApi';
import {
  addSessionMessage,
  auth,
  checkFirestoreInternalEligibility,
  createAdvisorySession,
  deleteAdvisorySession,
  deleteEngineeringAssessment,
  deleteFormalReport,
  fetchSessionMessages,
  fetchUserAssessments,
  fetchUserProfile,
  fetchUserReports,
  fetchUserSessions,
  makeSafeId,
  saveEngineeringAssessment,
  saveFormalReportRecord,
  signInWithGoogle,
  signOutUser,
  syncUserProfile,
  updateAdvisorySessionMeta,
  updateReportDeliveryStatus,
  type UserProfilePreferences,
} from './lib/firebase';
import {
  PALAPA_PLATFORM_URL,
  SERVICE_MODULES,
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AssessmentType,
  type AttachmentItem,
  type EngineeringAssessment,
  type EnterpriseActiveSelection,
  type EnterpriseOverviewPayload,
  type FormalReportRecord,
  type IndustrialAssetRecord,
  type IndustrySlug,
  type InternalBrief,
  type LanguagePreference,
  type MrPalapaPanelTarget,
  type OrganizationRecord,
  type OutputFormat,
  type PalapaDomainId,
  type ServiceModuleId,
  type SiteLanguage,
  type SolutionId,
  type TechnologyCategoryId,
  type UserRoleRecord,
  type VerifiedCallerInfo,
  type WorkspaceSectionId,
  type WorkspaceTab,
} from './types/vtba';

function resolveRouteFromPathname(pathname: string): {
  tab: WorkspaceTab;
  serviceId?: ServiceModuleId;
  solutionId?: SolutionId | null;
  industrySlug?: IndustrySlug | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { tab: 'home' };
  if (clean === '/consultation') return { tab: 'workspace' };
  if (clean === '/valnusa-workspace') return { tab: 'digital-workspace' };
  if (clean === '/about') return { tab: 'about' };
  if (clean === '/services') return { tab: 'services' };
  if (clean.startsWith('/services/')) {
    const slug = clean.slice('/services/'.length);
    const matched = SERVICE_MODULES.find((s) => s.id === slug);
    if (matched) return { tab: 'service-detail', serviceId: matched.id };
    return { tab: 'services' };
  }
  if (clean === '/solutions') return { tab: 'solutions', solutionId: null };
  if (clean.startsWith('/solutions/')) {
    const slug = clean.slice('/solutions/'.length);
    const matched = SOLUTION_PILLARS.find((s) => s.id === slug);
    return { tab: 'solutions', solutionId: matched ? matched.id : null };
  }
  if (clean === '/industries') return { tab: 'industries', industrySlug: null };
  if (clean.startsWith('/industries/')) {
    const slug = clean.slice('/industries/'.length);
    const matched = INDUSTRY_DETAILS.find((i) => i.slug === slug);
    return { tab: 'industries', industrySlug: matched ? matched.slug : null };
  }
  if (clean === '/products') return { tab: 'products' };
  if (clean === '/technologies') return { tab: 'technologies' };
  if (clean === '/insights' || clean === '/knowledge-center') return { tab: 'insights' };
  if (clean === '/contact') return { tab: 'contact' };
  if (clean === '/consultations') return { tab: 'cases' };
  if (clean === '/reports') return { tab: 'reports' };
  if (clean === '/resources') return { tab: 'calculators' };
  if (clean === '/internal') return { tab: 'internal' };
  return { tab: 'home' };
}

function tabToPathname(
  tab: WorkspaceTab,
  serviceId?: ServiceModuleId,
  solutionId?: SolutionId | null,
  industrySlug?: IndustrySlug | null
): string {
  switch (tab) {
    case 'home':
      return '/';
    case 'workspace':
      return '/consultation';
    case 'digital-workspace':
      return '/valnusa-workspace';
    case 'about':
      return '/about';
    case 'services':
      return '/services';
    case 'service-detail':
      return serviceId ? `/services/${serviceId}` : '/services';
    case 'solutions':
      return solutionId ? `/solutions/${solutionId}` : '/solutions';
    case 'products':
      return '/products';
    case 'industries':
      return industrySlug ? `/industries/${industrySlug}` : '/industries';
    case 'technologies':
      return '/technologies';
    case 'insights':
      return '/knowledge-center';
    case 'contact':
      return '/contact';
    case 'cases':
      return '/consultations';
    case 'reports':
      return '/reports';
    case 'calculators':
      return '/resources';
    case 'internal':
      return '/internal';
    default:
      return '/';
  }
}

interface NavOptions {
  calculatorType?: AssessmentType;
  productsFocus?: ProductsInitialFocus | null;
  hubTab?: ProductsHubTab;
  technologyCategoryId?: TechnologyCategoryId;
  technologyId?: string;
  solutionId?: SolutionId | null;
  industrySlug?: IndustrySlug | null;
  articleId?: string | null;
  workspaceSection?: WorkspaceSectionId;
}

function MainApp() {
  const initialRoute = resolveRouteFromPathname(window.location.pathname);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialRoute.tab);
  const [activeServiceId, setActiveServiceId] = useState<ServiceModuleId>(
    initialRoute.serviceId || 'technical-assistant'
  );
  const [activePalapaDomain, setActivePalapaDomain] = useState<PalapaDomainId>('engineering');
  const [selectedSolutionId, setSelectedSolutionId] = useState<SolutionId | null>(
    initialRoute.solutionId ?? null
  );
  const [selectedIndustrySlug, setSelectedIndustrySlug] = useState<IndustrySlug | null>(
    initialRoute.industrySlug ?? null
  );
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [productsHubTab, setProductsHubTab] = useState<ProductsHubTab>('overview');
  const [selectedTechCatId, setSelectedTechCatId] = useState<TechnologyCategoryId | null>(null);
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);
  const [workspaceSection, setWorkspaceSection] = useState<WorkspaceSectionId>('dashboard');

  const [siteLang, setSiteLang] = useState<SiteLanguage>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfilePreferences | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accessTier, setAccessTier] = useState<AccessTier>('external');
  const [isAdmin, setIsAdmin] = useState(false);

  const [sessions, setSessions] = useState<AdvisorySession[]>([]);
  const [assessments, setAssessments] = useState<EngineeringAssessment[]>([]);
  const [savedReports, setSavedReports] = useState<FormalReportRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AdvisoryMessage[]>([]);

  const [mode, setMode] = useState<AdvisoryMode>('integrated');
  const [industry, setIndustry] = useState<string>('General Manufacturing');
  const [language, setLanguage] = useState<LanguagePreference>('auto');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('standard');

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [calculationContext, setCalculationContext] = useState<{
    title: string;
    summary: string;
  } | null>(null);
  const [initialCalculatorType, setInitialCalculatorType] = useState<AssessmentType | undefined>(
    undefined
  );
  const [productsFocus, setProductsFocus] = useState<ProductsInitialFocus | null>(null);

  // Enterprise MVP + Mr. Palapa Panel state
  const [organizations, setOrganizations] = useState<OrganizationRecord[]>([]);
  const [memberships, setMemberships] = useState<UserRoleRecord[]>([]);
  const [enterpriseSelection, setEnterpriseSelection] = useState<EnterpriseActiveSelection>({
    organizationId: null,
    plantId: null,
    assetId: null,
  });
  const [enterpriseOverview, setEnterpriseOverview] = useState<EnterpriseOverviewPayload | null>(
    null
  );
  const [enterpriseLoading, setEnterpriseLoading] = useState(false);
  const [enterpriseError, setEnterpriseError] = useState<string | null>(null);
  const [palapaHealth, setPalapaHealth] = useState<PalapaHealthStatus | null>(null);
  const [mrPalapaPanel, setMrPalapaPanel] = useState<MrPalapaPanelTarget>({ isOpen: false });

  const abortRef = useRef<AbortController | null>(null);
  const toolsDropdownRef = useRef<HTMLDivElement | null>(null);
  const hamburgerButtonRef = useRef<HTMLButtonElement | null>(null);
  const copy = SITE_COPY[siteLang];

  useEffect(() => {
    fetchPalapaHealth()
      .then(setPalapaHealth)
      .catch(() => {
        // Ignore transient health check failure
      });
  }, []);

  // Sync Tailwind .dark class on root html element
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Close desktop tools dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Lock background page scroll, handle Escape key, and auto-close on desktop breakpoint
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        window.setTimeout(() => hamburgerButtonRef.current?.focus(), 20);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 1280) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  // Browser back/forward popstate support
  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteFromPathname(window.location.pathname);
      setActiveTab(next.tab);
      if (next.serviceId) setActiveServiceId(next.serviceId);
      setSelectedSolutionId(next.solutionId ?? null);
      setSelectedIndustrySlug(next.industrySlug ?? null);
      setMobileMenuOpen(false);
      setToolsMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToTab = useCallback(
    (tab: WorkspaceTab, serviceId?: ServiceModuleId, opts?: NavOptions) => {
      const targetSvc = serviceId || activeServiceId;
      if (serviceId) setActiveServiceId(serviceId);

      if (opts?.calculatorType) {
        setInitialCalculatorType(opts.calculatorType);
      }
      if (opts?.productsFocus !== undefined) {
        setProductsFocus(opts.productsFocus);
      } else if (tab === 'products') {
        setProductsFocus(null);
      }
      if (opts?.hubTab !== undefined) {
        setProductsHubTab(opts.hubTab);
      } else if (tab === 'products') {
        setProductsHubTab('overview');
      }
      if (opts?.technologyCategoryId !== undefined) {
        setSelectedTechCatId(opts.technologyCategoryId);
      } else if (tab === 'products' && !opts?.hubTab) {
        setSelectedTechCatId(null);
      }
      if (opts?.technologyId !== undefined) {
        setSelectedTechId(opts.technologyId);
      } else if (tab === 'products' && !opts?.technologyId) {
        setSelectedTechId(null);
      }

      const nextSolutionId =
        opts?.solutionId !== undefined
          ? opts.solutionId
          : tab === 'solutions'
          ? null
          : selectedSolutionId;
      if (opts?.solutionId !== undefined || tab === 'solutions') {
        setSelectedSolutionId(nextSolutionId ?? null);
      }

      const nextIndustrySlug =
        opts?.industrySlug !== undefined
          ? opts.industrySlug
          : tab === 'industries'
          ? null
          : selectedIndustrySlug;
      if (opts?.industrySlug !== undefined || tab === 'industries') {
        setSelectedIndustrySlug(nextIndustrySlug ?? null);
      }

      if (opts?.articleId !== undefined) {
        setSelectedArticleId(opts.articleId);
      } else if (tab === 'insights') {
        setSelectedArticleId(null);
      }

      if (opts?.workspaceSection) {
        setWorkspaceSection(opts.workspaceSection);
      }

      setActiveTab(tab);
      setMobileMenuOpen(false);
      setToolsMenuOpen(false);
      const nextPath = tabToPathname(
        tab,
        targetSvc,
        tab === 'solutions' ? nextSolutionId : null,
        tab === 'industries' ? nextIndustrySlug : null
      );
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeServiceId, selectedSolutionId, selectedIndustrySlug]
  );

  const handleToggleSiteLang = (nextLang: SiteLanguage) => {
    setSiteLang(nextLang);
    setLanguage(nextLang);
  };

  const loadEnterpriseForToken = useCallback(
    async (idToken: string, preferredOrgId?: string | null) => {
      setEnterpriseLoading(true);
      setEnterpriseError(null);
      try {
        const { organizations: orgs, memberships: mems } =
          await listEnterpriseOrganizations(idToken);
        setOrganizations(orgs);
        setMemberships(mems);

        const targetOrgId =
          preferredOrgId && orgs.some((o) => o.orgId === preferredOrgId)
            ? preferredOrgId
            : orgs[0]?.orgId || null;

        if (targetOrgId) {
          const ov = await fetchOrganizationOverview(idToken, targetOrgId);
          setEnterpriseOverview(ov);
          setEnterpriseSelection((prev) => ({
            organizationId: targetOrgId,
            plantId:
              prev.organizationId === targetOrgId &&
              prev.plantId &&
              ov.plants.some((p) => p.id === prev.plantId)
                ? prev.plantId
                : ov.plants[0]?.id || null,
            assetId:
              prev.organizationId === targetOrgId &&
              prev.assetId &&
              ov.assets.some((a) => a.id === prev.assetId)
                ? prev.assetId
                : null,
          }));
        } else {
          setEnterpriseOverview(null);
          setEnterpriseSelection({ organizationId: null, plantId: null, assetId: null });
        }
      } catch (err) {
        setEnterpriseError(
          err instanceof Error ? err.message : 'Unable to load enterprise organization context.'
        );
      } finally {
        setEnterpriseLoading(false);
      }
    },
    []
  );

  const verifyBackendAndLoadData = useCallback(
    async (firebaseUser: User | null) => {
      if (!firebaseUser) {
        setAccessTier('external');
        setIsAdmin(false);
        setUserProfile(null);
        setSessions([]);
        setAssessments([]);
        setSavedReports([]);
        setActiveSessionId(null);
        setMessages([]);
        setOrganizations([]);
        setMemberships([]);
        setEnterpriseOverview(null);
        setEnterpriseSelection({ organizationId: null, plantId: null, assetId: null });
        setEnterpriseError(null);
        return;
      }

      setDataLoading(true);
      try {
        const idToken = await firebaseUser.getIdToken();
        const resp = await fetch('/api/auth/verify-tier', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (resp.ok) {
          const info = (await resp.json()) as VerifiedCallerInfo;
          let resolvedTier: AccessTier = info.accessTier;
          if (resolvedTier === 'external') {
            const inRoster = await checkFirestoreInternalEligibility(firebaseUser.uid);
            if (inRoster) resolvedTier = 'internal_verified';
          }
          setAccessTier(resolvedTier);
          setIsAdmin(Boolean(info.isAdmin));
        } else {
          setAccessTier('external');
          setIsAdmin(false);
        }

        await syncUserProfile(firebaseUser);
        const [userSessions, userAssessments, userReports, profilePrefs] = await Promise.all([
          fetchUserSessions(firebaseUser.uid),
          fetchUserAssessments(firebaseUser.uid),
          fetchUserReports(firebaseUser.uid),
          fetchUserProfile(firebaseUser.uid),
          loadEnterpriseForToken(idToken),
        ]);
        setSessions(userSessions);
        setAssessments(userAssessments);
        setSavedReports(userReports);
        if (profilePrefs) {
          setUserProfile(profilePrefs);
          setIndustry(profilePrefs.defaultIndustry);
          setLanguage(profilePrefs.preferredLanguage);
        }
      } catch (err) {
        console.error('Initialization error:', err);
      } finally {
        setDataLoading(false);
      }
    },
    [loadEnterpriseForToken]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      void verifyBackendAndLoadData(firebaseUser);
    });
    return () => unsub();
  }, [verifyBackendAndLoadData]);

  const handleSignIn = async () => {
    setErrorBanner(null);
    try {
      await signInWithGoogle();
    } catch {
      setErrorBanner('Please sign in again to continue.');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (activeTab === 'internal' || activeTab === 'digital-workspace') {
      navigateToTab('home');
    }
  };

  const handleOpenServiceDetail = (serviceId: ServiceModuleId) => {
    navigateToTab('service-detail', serviceId);
  };

  const handleStartPalapa = (opts?: {
    domainId?: PalapaDomainId;
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => {
    const matchedDom = opts?.domainId
      ? PALAPA_DOMAINS.find((d) => d.id === opts.domainId)
      : PALAPA_DOMAINS.find((d) => d.mappedService === opts?.serviceId);
    const svcId = matchedDom?.mappedService || opts?.serviceId || 'technical-assistant';
    const svc = SERVICE_MODULES.find((s) => s.id === svcId);

    if (matchedDom) {
      setActivePalapaDomain(matchedDom.id);
      setMode(matchedDom.defaultMode);
    } else if (svc) {
      setMode(svc.defaultMode);
    }
    setActiveServiceId(svcId);
    if (opts?.industry) {
      setIndustry(opts.industry);
    }
    if (opts?.promptTitle && opts?.promptSummary) {
      setCalculationContext({ title: opts.promptTitle, summary: opts.promptSummary });
    }
    navigateToTab('workspace', svcId);
  };

  const handleOpenServiceWorkspace = (serviceId: ServiceModuleId) => {
    const svc = SERVICE_MODULES.find((s) => s.id === serviceId);
    setActiveServiceId(serviceId);
    if (svc) {
      setMode(svc.defaultMode);
    }
    navigateToTab('workspace', serviceId);
  };

  const handleSelectSession = async (sessionId: string) => {
    setActiveSessionId(sessionId);
    setErrorBanner(null);

    const sess = sessions.find((s) => s.id === sessionId);
    if (sess) {
      setMode(sess.mode);
      setIndustry(sess.industry);
      setLanguage(sess.language);
      if (sess.mode === 'assistant') {
        setActiveServiceId('technical-assistant');
        setActivePalapaDomain('engineering');
      } else if (sess.mode === 'business') {
        setActiveServiceId('business-advisory');
        setActivePalapaDomain('business');
      } else if (sess.mode === 'advisor') {
        setActiveServiceId('maintenance-reliability');
        setActivePalapaDomain('reliability');
      } else {
        setActiveServiceId('engineering-solutions');
        setActivePalapaDomain('research');
      }
    }

    if (user) {
      const msgs = await fetchSessionMessages(sessionId, user.uid);
      setMessages(msgs);
    }
  };

  const handleNewSession = () => {
    setActiveSessionId(null);
    setMessages([]);
    setErrorBanner(null);
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (user) {
      await deleteAdvisorySession(sessionId, user.uid);
    }
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
      setMessages([]);
    }
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const handleSelectOrganization = async (orgId: string) => {
    if (!user) return;
    setEnterpriseSelection({ organizationId: orgId, plantId: null, assetId: null });
    const token = await user.getIdToken();
    await loadEnterpriseForToken(token, orgId);
  };

  const handleSelectPlant = (plantId: string | null) => {
    setEnterpriseSelection((prev) => ({
      ...prev,
      plantId,
      assetId: null,
    }));
  };

  const handleSelectAsset = (assetId: string | null) => {
    const matched = enterpriseOverview?.assets.find((a) => a.id === assetId);
    setEnterpriseSelection((prev) => ({
      ...prev,
      plantId: matched ? matched.plantId : prev.plantId,
      assetId,
    }));
  };

  const handleSeedDemoWorkspace = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setEnterpriseLoading(true);
    setEnterpriseError(null);
    try {
      const token = await user.getIdToken();
      const seeded = await seedEnterpriseDemoWorkspace(token);
      await loadEnterpriseForToken(token, seeded.orgId);
      setEnterpriseSelection({
        organizationId: seeded.orgId,
        plantId: seeded.plantId,
        assetId: seeded.assetIds[0] || null,
      });
    } catch (err) {
      setEnterpriseError(
        err instanceof Error ? err.message : 'Unable to initialize sample enterprise workspace.'
      );
    } finally {
      setEnterpriseLoading(false);
    }
  };

  const handleRefreshEnterpriseOverview = async () => {
    if (!user || !enterpriseSelection.organizationId) return;
    const token = await user.getIdToken();
    await loadEnterpriseForToken(token, enterpriseSelection.organizationId);
  };

  const handleOpenMrPalapaPanel = (opts?: {
    organizationId?: string | null;
    plantId?: string | null;
    assetId?: string | null;
    contextTitle?: string;
    promptSeed?: string;
  }) => {
    const orgId = opts?.organizationId ?? enterpriseSelection.organizationId;
    const plantId = opts?.plantId ?? enterpriseSelection.plantId;
    const assetId = opts?.assetId ?? enterpriseSelection.assetId;
    if (orgId || plantId || assetId) {
      setEnterpriseSelection({
        organizationId: orgId || null,
        plantId: plantId || null,
        assetId: assetId || null,
      });
    }
    setMrPalapaPanel({
      isOpen: true,
      organizationId: orgId,
      plantId,
      assetId,
      contextTitle: opts?.contextTitle,
      promptSeed: opts?.promptSeed,
    });
  };

  const handleSendAssetToCalculator = (
    asset: IndustrialAssetRecord,
    calcType: AssessmentType
  ) => {
    setEnterpriseSelection((prev) => ({
      ...prev,
      organizationId: asset.orgId,
      plantId: asset.plantId,
      assetId: asset.id,
    }));
    navigateToTab('digital-workspace', undefined, {
      workspaceSection: 'calculators',
      calculatorType: calcType,
    });
  };

  const handleSendMessage = async (text: string, attachments: AttachmentItem[]) => {
    setErrorBanner(null);
    const displayText =
      text || `Analyze attached file(s): ${attachments.map((a) => a.name).join(', ')}`;

    const attachmentLabel = attachments.map((a) => a.name).join(', ') || undefined;
    let currentSessionId = activeSessionId;
    const ownerId = user?.uid || 'guest';
    const activeOrgId =
      (mrPalapaPanel.isOpen ? mrPalapaPanel.organizationId : enterpriseSelection.organizationId) ||
      undefined;
    const activePlantId =
      (mrPalapaPanel.isOpen ? mrPalapaPanel.plantId : enterpriseSelection.plantId) || undefined;
    const activeAssetId =
      (mrPalapaPanel.isOpen ? mrPalapaPanel.assetId : enterpriseSelection.assetId) || undefined;

    if (!currentSessionId) {
      currentSessionId = makeSafeId('sess');
      const title = displayText.slice(0, 80);
      const newSess: AdvisorySession = {
        id: currentSessionId,
        ownerId,
        title,
        mode,
        industry,
        language,
        accessTier,
        messageCount: 0,
        lastMessagePreview: displayText.slice(0, 140),
        orgId: activeOrgId,
        plantId: activePlantId,
        assetId: activeAssetId,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };

      if (user) {
        await createAdvisorySession({
          sessionId: currentSessionId,
          ownerId: user.uid,
          title,
          mode,
          industry,
          language,
          accessTier,
          lastMessagePreview: displayText.slice(0, 140),
          orgId: activeOrgId,
          plantId: activePlantId,
          assetId: activeAssetId,
        });
      }
      setSessions((prev) => [newSess, ...prev]);
      setActiveSessionId(currentSessionId);
    }

    const userMsgId = makeSafeId('msg');
    const userMsg: AdvisoryMessage = {
      id: userMsgId,
      sessionId: currentSessionId,
      ownerId,
      role: 'user',
      content: displayText,
      mode,
      attachmentName: attachmentLabel,
      createdAtMs: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    if (user) {
      await addSessionMessage({
        sessionId: currentSessionId,
        messageId: userMsgId,
        ownerId: user.uid,
        role: 'user',
        content: displayText,
        mode,
        attachmentName: attachmentLabel,
      });
    }

    setIsStreaming(true);
    setStreamingText('');
    const controller = new AbortController();
    abortRef.current = controller;

    let accumulated = '';
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (user) {
        const idToken = await user.getIdToken();
        headers.Authorization = `Bearer ${idToken}`;
      }

      const response = await fetch('/api/advise/stream', {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          message: displayText,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          mode,
          industry,
          language,
          outputFormat,
          attachments: attachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            data: a.data,
          })),
          calculationContext: calculationContext?.summary || undefined,
          organizationId: activeOrgId || undefined,
          plantId: activePlantId || undefined,
          assetId: activeAssetId || undefined,
        }),
      });

      if (!response.ok) {
        const errPayload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errPayload.error || `Request failed (${response.status})`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming response body unavailable.');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          const dataLine = block.split('\n').find((l) => l.startsWith('data: '));
          if (!dataLine) continue;
          const jsonStr = dataLine.slice(6).trim();
          if (!jsonStr) continue;

          const event = JSON.parse(jsonStr) as {
            type: string;
            text?: string;
            error?: string;
          };

          if (event.type === 'chunk' && event.text) {
            accumulated += event.text;
            setStreamingText(accumulated);
          } else if (event.type === 'error') {
            throw new Error(event.error || 'PALAPA (Mr. Palapa) advisory stream error.');
          }
        }
      }

      if (accumulated.trim()) {
        const advisorMsgId = makeSafeId('msg');
        const advisorMsg: AdvisoryMessage = {
          id: advisorMsgId,
          sessionId: currentSessionId,
          ownerId,
          role: 'advisor',
          content: accumulated,
          mode,
          createdAtMs: Date.now(),
        };

        setMessages((prev) => [...prev, advisorMsg]);

        const totalCount = nextMessages.length + 1;
        const activeTitle =
          sessions.find((s) => s.id === currentSessionId)?.title || displayText.slice(0, 80);

        if (user) {
          await addSessionMessage({
            sessionId: currentSessionId,
            messageId: advisorMsgId,
            ownerId: user.uid,
            role: 'advisor',
            content: accumulated,
            mode,
          });
          await updateAdvisorySessionMeta({
            sessionId: currentSessionId,
            title: activeTitle,
            mode,
            industry,
            language,
            messageCount: totalCount,
            lastMessagePreview: accumulated.slice(0, 200),
          });
        }

        setSessions((prev) =>
          prev.map((s) =>
            s.id === currentSessionId
              ? {
                  ...s,
                  mode,
                  industry,
                  language,
                  messageCount: totalCount,
                  lastMessagePreview: accumulated.slice(0, 200),
                  updatedAtMs: Date.now(),
                }
              : s
          )
        );
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (accumulated.trim()) {
          const partialMsg: AdvisoryMessage = {
            id: makeSafeId('msg'),
            sessionId: currentSessionId,
            ownerId,
            role: 'advisor',
            content: accumulated,
            mode,
            createdAtMs: Date.now(),
          };
          setMessages((prev) => [...prev, partialMsg]);
        }
      } else {
        const rawMsg = err instanceof Error ? err.message : '';
        const lower = rawMsg.toLowerCase();
        if (lower.includes('failed to fetch') || lower.includes('network')) {
          setErrorBanner('Connection lost. Your previous input has been preserved.');
        } else if (
          lower.includes('503') ||
          lower.includes('unavailable') ||
          lower.includes('high demand')
        ) {
          setErrorBanner('PALAPA intelligence engine is temporarily busy. Please try again.');
        } else if (lower.includes('auth') || lower.includes('401')) {
          setErrorBanner('Please sign in again to continue.');
        } else {
          setErrorBanner(
            rawMsg || 'PALAPA intelligence engine is temporarily unavailable. Please try again.'
          );
        }
      }
    } finally {
      setIsStreaming(false);
      setStreamingText('');
      abortRef.current = null;
    }
  };

  const handleSendCalculationToAdvisor = (
    title: string,
    summary: string,
    suggestedIndustry: string
  ) => {
    setIndustry(suggestedIndustry);
    setMode('integrated');
    setActivePalapaDomain('engineering');
    setActiveServiceId('engineering-solutions');
    setCalculationContext({ title, summary });
    navigateToTab('workspace', 'engineering-solutions');
  };

  const handleSaveAssessment = async (payload: {
    title: string;
    type: AssessmentType;
    industry: string;
    summaryMetric: string;
    inputs: Record<string, number | string>;
    outputs: Record<string, number | string>;
  }) => {
    if (!user) return;
    const assessmentId = makeSafeId('assess');
    await saveEngineeringAssessment({
      assessmentId,
      ownerId: user.uid,
      ...payload,
      orgId: enterpriseSelection.organizationId || undefined,
      plantId: enterpriseSelection.plantId || undefined,
      assetId: enterpriseSelection.assetId || undefined,
    });
    const refreshed = await fetchUserAssessments(user.uid);
    setAssessments(refreshed);
  };

  const handleAnalyzeSavedAssessment = (assess: EngineeringAssessment) => {
    const summary = [
      `Saved Assessment: ${assess.title}`,
      `Type: ${assess.type}`,
      `Industry: ${assess.industry}`,
      `Summary Metric: ${assess.summaryMetric}`,
      `Inputs: ${JSON.stringify(assess.inputs)}`,
      `Outputs: ${JSON.stringify(assess.outputs)}`,
    ].join('\n');
    handleSendCalculationToAdvisor(assess.title, summary, assess.industry);
  };

  const handleDeleteAssessment = async (assessmentId: string) => {
    await deleteEngineeringAssessment(assessmentId);
    setAssessments((prev) => prev.filter((a) => a.id !== assessmentId));
  };

  const handleLaunchInternalBrief = (brief: InternalBrief) => {
    setIndustry(brief.targetIndustry);
    setMode('business');
    setActivePalapaDomain('business');
    setActiveServiceId('business-advisory');
    setCalculationContext({
      title: `Internal Brief · ${brief.title}`,
      summary: `Internal VALNUSA Brief (${brief.category} / ${brief.targetIndustry}):\n${brief.content}`,
    });
    setActiveSessionId(null);
    setMessages([]);
    navigateToTab('workspace', 'business-advisory');
  };

  const handleSaveReportRecord = async (params: {
    reportNumber: string;
    title: string;
    reportType: string;
    industry: string;
    clientName: string;
    version: string;
    documentStatus: string;
    executiveSummary: string;
    deliveryStatus: 'pdf_ready' | 'emailed' | 'draft';
  }): Promise<string | null> => {
    if (!user) return null;
    const reportId = makeSafeId('rpt');
    await saveFormalReportRecord({
      reportId,
      ownerId: user.uid,
      ...params,
      orgId: enterpriseSelection.organizationId || undefined,
      plantId: enterpriseSelection.plantId || undefined,
      assetId: enterpriseSelection.assetId || undefined,
    });
    const refreshed = await fetchUserReports(user.uid);
    setSavedReports(refreshed);
    return reportId;
  };

  const handleUpdateReportStatus = async (
    reportId: string,
    status: 'pdf_ready' | 'emailed' | 'draft'
  ) => {
    if (!user) return;
    await updateReportDeliveryStatus(reportId, status);
    setSavedReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, deliveryStatus: status, updatedAtMs: Date.now() } : r))
    );
  };

  const handleDeleteReportRecord = async (reportId: string) => {
    await deleteFormalReport(reportId);
    setSavedReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleFollowUpFromReport = (
    reportNumber: string,
    title: string,
    executiveSummary: string
  ) => {
    setCalculationContext({
      title: `Report Follow-Up · ${reportNumber}`,
      summary: `Follow-up context from ${reportNumber} (${title}):\n${executiveSummary}`,
    });
    navigateToTab('workspace', 'engineering-solutions');
  };

  // Exact 7 Desktop Primary Navigation Items
  const corporateNavItems: {
    id: WorkspaceTab;
    label: string;
    active: boolean;
  }[] = [
    { id: 'home', label: copy.nav.home, active: activeTab === 'home' },
    { id: 'about', label: copy.nav.about, active: activeTab === 'about' },
    {
      id: 'solutions',
      label: copy.nav.solutions,
      active:
        activeTab === 'solutions' || activeTab === 'services' || activeTab === 'service-detail',
    },
    { id: 'industries', label: copy.nav.industries, active: activeTab === 'industries' },
    {
      id: 'products',
      label: copy.nav.productsAndTech,
      active: activeTab === 'products' || activeTab === 'technologies',
    },
    { id: 'insights', label: copy.nav.knowledgeCenter, active: activeTab === 'insights' },
    { id: 'contact', label: copy.nav.contactPartnership, active: activeTab === 'contact' },
  ];

  const workspaceToolItems: {
    id: WorkspaceTab;
    label: string;
    active: boolean;
    section?: WorkspaceSectionId;
  }[] = [
    {
      id: 'digital-workspace',
      label: 'VALNUSA Workspace',
      active: activeTab === 'digital-workspace',
      section: 'dashboard',
    },
    { id: 'calculators', label: copy.nav.resources, active: activeTab === 'calculators' },
    { id: 'reports', label: copy.nav.myReports, active: activeTab === 'reports' },
    { id: 'cases', label: copy.nav.myConsultations, active: activeTab === 'cases' },
  ];

  if (accessTier === 'internal_verified') {
    workspaceToolItems.push({
      id: 'internal',
      label: copy.nav.internal,
      active: activeTab === 'internal',
    });
  }

  const sharedSectionProps = {
    siteLang,
    onStartConsultation: handleStartPalapa,
    onOpenServiceDetail: handleOpenServiceDetail,
    onNavigateTab: (tab: WorkspaceTab, opts?: NavOptions) =>
      navigateToTab(tab, undefined, opts),
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FC] dark:bg-[#070D19] text-[#101E3A] dark:text-slate-100">
      {/* Official VALNUSA White Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 xl:h-16 px-4 sm:px-6 lg:px-8 bg-white text-[#101E3A] border-b border-[#DCE4EE] shadow-[0_1px_2px_rgba(16,30,58,0.04)] flex items-center shrink-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2.5">
          {/* Zone 1: Official VALNUSA Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToTab('home');
            }}
            className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8] rounded-md py-1"
            aria-label="VALNUSA — Powered by Excellence Home"
          >
            <ValnusaBrandMark variant="header" compact />
          </a>

          {/* Zone 2: Desktop Single-Line Corporate Navigation (7 Official Sections) */}
          <nav
            className="hidden xl:flex items-center gap-2.5 2xl:gap-5 text-[12.5px] 2xl:text-[13px] font-medium"
            aria-label="Primary Navigation"
          >
            {corporateNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToTab(item.id)}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  item.active
                    ? 'border-[#1686C8] text-[#101E3A] font-semibold'
                    : 'border-transparent text-[#526477] hover:text-[#101E3A] hover:border-[#DCE4EE]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: PALAPA External Platform CTA + EN|ID + Tools/Workspace + Account + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 2xl:gap-2 shrink-0">
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="PALAPA — https://mr-palapa.ai.studio"
              className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-full bg-[#1686C8] text-white hover:bg-[#1272AC] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{copy.nav.consultation}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {/* Language Toggle EN | ID */}
            <div
              className="hidden sm:inline-flex items-center rounded-lg border border-[#DCE4EE] p-0.5 bg-[#F6F9FC]"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => handleToggleSiteLang('en')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  siteLang === 'en'
                    ? 'bg-[#101E3A] text-white'
                    : 'text-[#526477] hover:text-[#101E3A]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleToggleSiteLang('id')}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  siteLang === 'id'
                    ? 'bg-[#101E3A] text-white'
                    : 'text-[#526477] hover:text-[#101E3A]'
                }`}
              >
                ID
              </button>
            </div>

            {/* Desktop Workspace & Tools Dropdown (xl+) */}
            <div className="hidden xl:block relative" ref={toolsDropdownRef}>
              <button
                type="button"
                onClick={() => setToolsMenuOpen((o) => !o)}
                aria-expanded={toolsMenuOpen}
                className={`inline-flex items-center gap-1 px-2.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  workspaceToolItems.some((t) => t.active)
                    ? 'border-[#1686C8] text-[#1686C8] bg-[#F6F9FC]'
                    : 'border-[#DCE4EE] text-[#101E3A] hover:bg-[#F6F9FC]'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5 text-[#1686C8]" />
                <span>{copy.nav.workspace}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {toolsMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 shadow-lg py-1.5 z-50">
                  {workspaceToolItems.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() =>
                        navigateToTab(
                          tool.id,
                          undefined,
                          tool.section ? { workspaceSection: tool.section } : undefined
                        )
                      }
                      className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors ${
                        tool.active
                          ? 'bg-[#F6F9FC] dark:bg-slate-800 text-[#1686C8] dark:text-[#38BDF8]'
                          : 'text-[#101E3A] dark:text-slate-200 hover:bg-[#F6F9FC] dark:hover:bg-slate-800'
                      }`}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Account / Login Action */}
            <div className="hidden sm:flex items-center">
              {!authReady ? (
                <span className="text-xs text-[#526477] px-2">...</span>
              ) : user ? (
                <button
                  type="button"
                  onClick={() =>
                    navigateToTab('digital-workspace', undefined, { workspaceSection: 'dashboard' })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 2xl:px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border border-[#DCE4EE] text-[#101E3A] hover:bg-[#F6F9FC] transition-colors whitespace-nowrap shrink-0"
                  title={user.email || undefined}
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#1686C8]" />
                  <span>{userProfile?.displayName?.split(' ')[0] || 'Account'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  className="inline-flex items-center justify-center px-2.5 2xl:px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg border border-[#DCE4EE] text-[#101E3A] hover:bg-[#F6F9FC] transition-colors whitespace-nowrap shrink-0"
                >
                  {copy.nav.signIn}
                </button>
              )}
            </div>

            {/* Mobile / Tablet Hamburger */}
            <button
              ref={hamburgerButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-[#DCE4EE] text-[#101E3A] hover:bg-[#EAF4FB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1686C8]"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-fullscreen-nav"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Full-Screen Navigation Overlay with Nested Submenus */}
      <MobileFullScreenNav
        isOpen={mobileMenuOpen}
        onClose={() => {
          setMobileMenuOpen(false);
          window.setTimeout(() => hamburgerButtonRef.current?.focus(), 20);
        }}
        activeTab={activeTab}
        activeSolutionId={selectedSolutionId}
        activeIndustrySlug={selectedIndustrySlug}
        activeWorkspaceSection={workspaceSection}
        productsFocus={productsFocus}
        initialCalculatorType={initialCalculatorType}
        siteLang={siteLang}
        darkMode={darkMode}
        accessTier={accessTier}
        isAuthenticated={Boolean(user)}
        userEmail={user?.email}
        navCopy={copy.nav}
        onNavigateTab={(tab, opts) => navigateToTab(tab, undefined, opts)}
        onToggleSiteLang={handleToggleSiteLang}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'home' && (
          <HomepageView
            siteLang={siteLang}
            isAuthenticated={Boolean(user)}
            onNavigateTab={(tab, opts) => navigateToTab(tab, undefined, opts)}
            onStartPalapa={handleStartPalapa}
            onSignIn={() => void handleSignIn()}
          />
        )}

        {activeTab === 'about' && <AboutUsView {...sharedSectionProps} />}
        {activeTab === 'services' && <ServicesOverviewView {...sharedSectionProps} />}
        {activeTab === 'service-detail' && (
          <ServiceDetailView
            serviceId={activeServiceId}
            siteLang={siteLang}
            onSelectServiceDetail={handleOpenServiceDetail}
            onStartConsultation={(svcId) => handleStartPalapa({ serviceId: svcId })}
            onBackToServices={() => navigateToTab('solutions')}
          />
        )}

        {activeTab === 'solutions' && (
          <SolutionsView
            {...sharedSectionProps}
            selectedSolutionId={selectedSolutionId}
            onSelectSolution={(id) =>
              navigateToTab('solutions', undefined, { solutionId: id })
            }
          />
        )}

        {activeTab === 'products' && (
          <ProductsTechnologiesHub
            siteLang={siteLang}
            initialHubTab={productsHubTab}
            initialFocus={productsFocus}
            initialTechnologyCategoryId={selectedTechCatId}
            initialTechnologyId={selectedTechId}
            onStartConsultation={handleStartPalapa}
            onOpenServiceDetail={handleOpenServiceDetail}
            onOpenSolutionDetail={(solId) =>
              navigateToTab('solutions', undefined, { solutionId: solId })
            }
            onNavigateTab={(tab, opts) => navigateToTab(tab, undefined, opts)}
          />
        )}

        {activeTab === 'industries' && (
          <IndustriesView
            {...sharedSectionProps}
            selectedIndustrySlug={selectedIndustrySlug}
            onSelectIndustry={(slug) =>
              navigateToTab('industries', undefined, { industrySlug: slug })
            }
          />
        )}

        {activeTab === 'technologies' && <TechnologiesView {...sharedSectionProps} />}

        {activeTab === 'insights' && (
          <ProjectsInsightsView
            {...sharedSectionProps}
            selectedArticleId={selectedArticleId}
            onSelectArticle={(id) => setSelectedArticleId(id)}
          />
        )}

        {activeTab === 'contact' && <ContactUsView {...sharedSectionProps} />}

        {activeTab === 'workspace' && (
          <AdvisoryConsole
            siteLang={siteLang}
            activeDomainId={activePalapaDomain}
            onSelectDomain={setActivePalapaDomain}
            activeServiceId={activeServiceId}
            onSelectService={handleOpenServiceWorkspace}
            onBackHome={() => navigateToTab('home')}
            onOpenCalculators={() => navigateToTab('calculators')}
            onOpenWorkspace={() =>
              navigateToTab('digital-workspace', undefined, { workspaceSection: 'dashboard' })
            }
            sessions={sessions}
            activeSessionId={activeSessionId}
            messages={messages}
            mode={mode}
            industry={industry}
            language={language}
            outputFormat={outputFormat}
            accessTier={accessTier}
            isAuthenticated={Boolean(user)}
            isStreaming={isStreaming}
            streamingText={streamingText}
            errorBanner={errorBanner}
            calculationContext={calculationContext}
            onClearCalculationContext={() => setCalculationContext(null)}
            onSelectSession={(id) => {
              void handleSelectSession(id);
              navigateToTab('workspace');
            }}
            onNewSession={handleNewSession}
            onDeleteSession={(id) => void handleDeleteSession(id)}
            onChangeMode={setMode}
            onChangeIndustry={setIndustry}
            onChangeLanguage={setLanguage}
            onChangeOutputFormat={setOutputFormat}
            onSendMessage={handleSendMessage}
            onStopStreaming={handleStopStreaming}
            onDismissError={() => setErrorBanner(null)}
            onCreateReport={() => navigateToTab('reports')}
            enterpriseBanner={
              enterpriseOverview
                ? {
                    orgName: enterpriseOverview.organization.name,
                    role: enterpriseOverview.membership.role,
                    plantName: enterpriseOverview.plants.find(
                      (p) => p.id === enterpriseSelection.plantId
                    )?.name,
                    assetTag: enterpriseOverview.assets.find(
                      (a) => a.id === enterpriseSelection.assetId
                    )?.assetTag,
                    assetName: enterpriseOverview.assets.find(
                      (a) => a.id === enterpriseSelection.assetId
                    )?.name,
                  }
                : null
            }
            onOpenEnterpriseAssets={() =>
              navigateToTab('digital-workspace', undefined, { workspaceSection: 'assets' })
            }
          />
        )}

        {activeTab === 'digital-workspace' && (
          <ValnusaWorkspaceView
            siteLang={siteLang}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onToggleSiteLang={handleToggleSiteLang}
            activeSection={workspaceSection}
            onSelectSection={setWorkspaceSection}
            isAuthenticated={Boolean(user)}
            uid={user?.uid || null}
            userEmail={user?.email || null}
            userProfile={userProfile}
            onProfileUpdated={setUserProfile}
            accessTier={accessTier}
            isAdmin={isAdmin}
            dataLoading={dataLoading}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onReverifyTier={() => verifyBackendAndLoadData(user)}
            activeDomainId={activePalapaDomain}
            onSelectDomain={setActivePalapaDomain}
            activeServiceId={activeServiceId}
            onSelectService={setActiveServiceId}
            sessions={sessions}
            activeSessionId={activeSessionId}
            messages={messages}
            mode={mode}
            industry={industry}
            language={language}
            outputFormat={outputFormat}
            isStreaming={isStreaming}
            streamingText={streamingText}
            errorBanner={errorBanner}
            calculationContext={calculationContext}
            onClearCalculationContext={() => setCalculationContext(null)}
            onSelectSession={(id) => void handleSelectSession(id)}
            onNewSession={handleNewSession}
            onDeleteSession={handleDeleteSession}
            onChangeMode={setMode}
            onChangeIndustry={setIndustry}
            onChangeLanguage={setLanguage}
            onChangeOutputFormat={setOutputFormat}
            onSendMessage={handleSendMessage}
            onStopStreaming={handleStopStreaming}
            onDismissError={() => setErrorBanner(null)}
            initialCalculatorType={initialCalculatorType}
            assessments={assessments}
            savedReports={savedReports}
            onSendToAdvisor={handleSendCalculationToAdvisor}
            onSaveAssessment={handleSaveAssessment}
            onAnalyzeAssessment={handleAnalyzeSavedAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            onSaveReportRecord={handleSaveReportRecord}
            onUpdateReportStatus={handleUpdateReportStatus}
            onDeleteReportRecord={handleDeleteReportRecord}
            onFollowUpInConsole={handleFollowUpFromReport}
            onLaunchInternalAdvisory={handleLaunchInternalBrief}
            getIdToken={() => (user ? user.getIdToken() : Promise.resolve(null))}
            organizations={organizations}
            memberships={memberships}
            enterpriseSelection={enterpriseSelection}
            enterpriseOverview={enterpriseOverview}
            enterpriseLoading={enterpriseLoading}
            enterpriseError={enterpriseError}
            palapaHealth={palapaHealth}
            onSelectOrganization={(orgId) => void handleSelectOrganization(orgId)}
            onSelectPlant={handleSelectPlant}
            onSelectAsset={handleSelectAsset}
            onSeedDemoWorkspace={handleSeedDemoWorkspace}
            onRefreshEnterpriseOverview={handleRefreshEnterpriseOverview}
            onOpenMrPalapaPanel={handleOpenMrPalapaPanel}
            onSendAssetToCalculator={handleSendAssetToCalculator}
          />
        )}

        {activeTab === 'calculators' && (
          <EngineeringCalculators
            industry={industry}
            isAuthenticated={Boolean(user)}
            initialCalculatorType={initialCalculatorType}
            onSendToAdvisor={handleSendCalculationToAdvisor}
            onSaveAssessment={handleSaveAssessment}
          />
        )}

        {activeTab === 'reports' && (
          <ReportStudio
            isAuthenticated={Boolean(user)}
            uid={user?.uid || null}
            userEmail={user?.email || null}
            sessions={sessions}
            activeSessionId={activeSessionId}
            activeMessages={messages}
            defaultIndustry={industry}
            defaultLanguage={language}
            calculationContext={calculationContext}
            savedReports={savedReports}
            onSaveReportRecord={handleSaveReportRecord}
            onUpdateReportStatus={handleUpdateReportStatus}
            onDeleteReportRecord={handleDeleteReportRecord}
            onFollowUpInConsole={handleFollowUpFromReport}
            getIdToken={() => (user ? user.getIdToken() : Promise.resolve(null))}
            enterpriseSelection={enterpriseSelection}
          />
        )}

        {activeTab === 'cases' && (
          <SavedCasesView
            isAuthenticated={Boolean(user)}
            isLoading={dataLoading}
            sessions={sessions}
            assessments={assessments}
            onSignIn={() => void handleSignIn()}
            onOpenSession={(id) => {
              void handleSelectSession(id);
              navigateToTab('workspace');
            }}
            onDeleteSession={handleDeleteSession}
            onAnalyzeAssessment={handleAnalyzeSavedAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            onStartNewConsultation={() => {
              handleNewSession();
              handleStartPalapa({ domainId: 'engineering' });
            }}
          />
        )}

        {activeTab === 'internal' && accessTier === 'internal_verified' && (
          <InternalWorkspace
            isAuthenticated={Boolean(user)}
            uid={user?.uid || null}
            userEmail={user?.email || null}
            accessTier={accessTier}
            isAdmin={isAdmin}
            onSignIn={() => void handleSignIn()}
            onReverifyTier={() => verifyBackendAndLoadData(user)}
            onLaunchInternalAdvisory={handleLaunchInternalBrief}
          />
        )}
      </main>

      {/* Official VALNUSA Deep Navy Footer */}
      <footer className="bg-[#101E3A] text-white border-t border-white/10 pb-16 xl:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <ValnusaBrandMark variant="footer" compact />
            <div className="space-y-0.5 sm:border-l sm:border-white/15 sm:pl-4">
              <div className="text-xs text-slate-200 font-medium">
                Industrial Maintenance &amp; Reliability Solutions
              </div>
              <div className="text-[11px] text-slate-300">
                Powered by Excellence.
              </div>
              <div className="text-[11px] text-[#75D3F5]">
                valnusa.solutions@gmail.com · https://valnusa.ai.studio
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
            <button
              type="button"
              onClick={() => navigateToTab('home')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.home}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('about')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.about}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('solutions')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.solutions}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('industries')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.industries}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('products')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.productsAndTech}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('insights')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.knowledgeCenter}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('contact')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.contactPartnership}
            </button>
            <a
              href={PALAPA_PLATFORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#38BDF8] font-semibold hover:text-white transition-colors"
            >
              <span>PALAPA (mr-palapa.ai.studio)</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/20 text-xs font-medium text-white hover:bg-white/10 transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {darkMode ? 'Light Theme' : 'Dark Theme'}
            </button>
          </div>
        </div>
      </footer>

      {/* Official Floating Mr. Palapa AI Assistant across VALNUSA corporate website */}
      <MrPalapaFloatingWidget
        activeTab={activeTab}
        siteLang={siteLang}
        hidden={
          mobileMenuOpen ||
          mrPalapaPanel.isOpen ||
          activeTab === 'workspace' ||
          (activeTab === 'digital-workspace' && workspaceSection === 'consultations')
        }
        organizationId={enterpriseSelection.organizationId}
        plantId={enterpriseSelection.plantId}
        assetId={enterpriseSelection.assetId}
        activeAssetLabel={
          enterpriseSelection.assetId && enterpriseOverview
            ? enterpriseOverview.assets.find((a) => a.id === enterpriseSelection.assetId)
                ?.assetTag || null
            : null
        }
        onOpenFullWorkspace={() =>
          navigateToTab('digital-workspace', undefined, { workspaceSection: 'consultations' })
        }
        onNavigateTab={(tab, opts) => navigateToTab(tab, undefined, opts)}
      />

      <MrPalapaAssistantPanel
        panelTarget={mrPalapaPanel}
        siteLang={siteLang}
        isAuthenticated={Boolean(user)}
        userEmail={user?.email || null}
        overview={enterpriseOverview}
        activeAsset={
          enterpriseOverview?.assets.find(
            (a) => a.id === (mrPalapaPanel.assetId ?? enterpriseSelection.assetId)
          ) || null
        }
        messages={messages}
        mode={mode}
        isStreaming={isStreaming}
        streamingText={streamingText}
        errorBanner={errorBanner}
        onClose={() => setMrPalapaPanel((prev) => ({ ...prev, isOpen: false }))}
        onSignIn={() => void handleSignIn()}
        onChangeMode={setMode}
        onNewSession={handleNewSession}
        onSendMessage={handleSendMessage}
        onStopStreaming={handleStopStreaming}
        onDismissError={() => setErrorBanner(null)}
        onExpandFullConsole={() => {
          setMrPalapaPanel((prev) => ({ ...prev, isOpen: false }));
          navigateToTab('digital-workspace', undefined, { workspaceSection: 'consultations' });
        }}
        onOpenReportStudio={() => {
          setMrPalapaPanel((prev) => ({ ...prev, isOpen: false }));
          navigateToTab('digital-workspace', undefined, { workspaceSection: 'reports' });
        }}
      />

      {/* Mobile Sticky Bottom Navigation Bar (< xl) */}
      <MobileBottomNav
        activeTab={activeTab}
        siteLang={siteLang}
        onNavigateTab={(tab) => navigateToTab(tab)}
        onOpenMore={() => setMobileMenuOpen(true)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
