import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ChevronDown, Menu, Moon, Sun, User as UserIcon, X } from 'lucide-react';
import { AdvisoryConsole } from './components/AdvisoryConsole';
import {
  AboutUsView,
  ContactUsView,
  IndustriesView,
  ProductsView,
  ProjectsInsightsView,
  ServicesOverviewView,
  SolutionsView,
  TechnologiesView,
} from './components/CorporateSectionsViews';
import { EngineeringCalculators } from './components/EngineeringCalculators';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomepageView } from './components/HomepageView';
import { InternalWorkspace } from './components/InternalWorkspace';
import { ReportStudio } from './components/ReportStudio';
import { SavedCasesView } from './components/SavedCasesView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { ValnusaBrandMark } from './components/ValnusaBrandMark';
import { SITE_COPY } from './data/valnusaContent';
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
} from './lib/firebase';
import {
  INDUSTRY_VERTICALS,
  SERVICE_MODULES,
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AttachmentItem,
  type EngineeringAssessment,
  type FormalReportRecord,
  type InternalBrief,
  type LanguagePreference,
  type OutputFormat,
  type ServiceModuleId,
  type SiteLanguage,
  type VerifiedCallerInfo,
  type WorkspaceTab,
} from './types/vtba';

function resolveRouteFromPathname(pathname: string): {
  tab: WorkspaceTab;
  serviceId?: ServiceModuleId;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { tab: 'home' };
  if (clean === '/consultation') return { tab: 'workspace' };
  if (clean === '/about') return { tab: 'about' };
  if (clean === '/services') return { tab: 'services' };
  if (clean.startsWith('/services/')) {
    const slug = clean.slice('/services/'.length);
    const matched = SERVICE_MODULES.find((s) => s.id === slug);
    if (matched) return { tab: 'service-detail', serviceId: matched.id };
    return { tab: 'services' };
  }
  if (clean === '/solutions') return { tab: 'solutions' };
  if (clean === '/products') return { tab: 'products' };
  if (clean === '/industries') return { tab: 'industries' };
  if (clean === '/technologies') return { tab: 'technologies' };
  if (clean === '/insights') return { tab: 'insights' };
  if (clean === '/contact') return { tab: 'contact' };
  if (clean === '/consultations') return { tab: 'cases' };
  if (clean === '/reports') return { tab: 'reports' };
  if (clean === '/resources') return { tab: 'calculators' };
  if (clean === '/internal') return { tab: 'internal' };
  return { tab: 'home' };
}

function tabToPathname(tab: WorkspaceTab, serviceId?: ServiceModuleId): string {
  switch (tab) {
    case 'home':
      return '/';
    case 'workspace':
      return '/consultation';
    case 'about':
      return '/about';
    case 'services':
      return '/services';
    case 'service-detail':
      return serviceId ? `/services/${serviceId}` : '/services';
    case 'solutions':
      return '/solutions';
    case 'products':
      return '/products';
    case 'industries':
      return '/industries';
    case 'technologies':
      return '/technologies';
    case 'insights':
      return '/insights';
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

function MainApp() {
  const initialRoute = resolveRouteFromPathname(window.location.pathname);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialRoute.tab);
  const [activeServiceId, setActiveServiceId] = useState<ServiceModuleId>(
    initialRoute.serviceId || 'technical-assistant'
  );
  const [siteLang, setSiteLang] = useState<SiteLanguage>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [user, setUser] = useState<User | null>(null);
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
  const [industry, setIndustry] = useState<string>(INDUSTRY_VERTICALS[8]);
  const [language, setLanguage] = useState<LanguagePreference>('auto');
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('standard');

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [calculationContext, setCalculationContext] = useState<{
    title: string;
    summary: string;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const toolsDropdownRef = useRef<HTMLDivElement | null>(null);
  const copy = SITE_COPY[siteLang];

  // Sync Tailwind .dark class on root html element
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Close desktop workspace tools dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        toolsDropdownRef.current &&
        !toolsDropdownRef.current.contains(e.target as Node)
      ) {
        setToolsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Browser back/forward popstate support
  useEffect(() => {
    const onPopState = () => {
      const next = resolveRouteFromPathname(window.location.pathname);
      setActiveTab(next.tab);
      if (next.serviceId) setActiveServiceId(next.serviceId);
      setMobileMenuOpen(false);
      setToolsMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateToTab = useCallback(
    (tab: WorkspaceTab, serviceId?: ServiceModuleId) => {
      const targetSvc = serviceId || activeServiceId;
      if (serviceId) setActiveServiceId(serviceId);
      setActiveTab(tab);
      setMobileMenuOpen(false);
      setToolsMenuOpen(false);
      const nextPath = tabToPathname(tab, targetSvc);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeServiceId]
  );

  const handleToggleSiteLang = (nextLang: SiteLanguage) => {
    setSiteLang(nextLang);
    setLanguage(nextLang);
  };

  const verifyBackendAndLoadData = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setAccessTier('external');
      setIsAdmin(false);
      setSessions([]);
      setAssessments([]);
      setSavedReports([]);
      setActiveSessionId(null);
      setMessages([]);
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
      const [userSessions, userAssessments, userReports] = await Promise.all([
        fetchUserSessions(firebaseUser.uid),
        fetchUserAssessments(firebaseUser.uid),
        fetchUserReports(firebaseUser.uid),
      ]);
      setSessions(userSessions);
      setAssessments(userAssessments);
      setSavedReports(userReports);
    } catch (err) {
      console.error('Initialization error:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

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
    if (activeTab === 'internal') {
      navigateToTab('home');
    }
  };

  const handleOpenServiceDetail = (serviceId: ServiceModuleId) => {
    navigateToTab('service-detail', serviceId);
  };

  const handleStartConsultation = (opts?: {
    serviceId?: ServiceModuleId;
    industry?: string;
    promptTitle?: string;
    promptSummary?: string;
  }) => {
    const svcId = opts?.serviceId || 'technical-assistant';
    const svc = SERVICE_MODULES.find((s) => s.id === svcId);
    setActiveServiceId(svcId);
    setMode(svc ? svc.defaultMode : 'integrated');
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
    navigateToTab('workspace');
    setErrorBanner(null);

    const sess = sessions.find((s) => s.id === sessionId);
    if (sess) {
      setMode(sess.mode);
      setIndustry(sess.industry);
      setLanguage(sess.language);
      if (sess.mode === 'assistant') setActiveServiceId('technical-assistant');
      else if (sess.mode === 'business') setActiveServiceId('business-advisory');
      else if (sess.mode === 'advisor') setActiveServiceId('maintenance-reliability');
      else setActiveServiceId('engineering-solutions');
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

  const handleSendMessage = async (text: string, attachments: AttachmentItem[]) => {
    setErrorBanner(null);
    const displayText =
      text ||
      `Analyze attached file(s): ${attachments.map((a) => a.name).join(', ')}`;

    const attachmentLabel = attachments.map((a) => a.name).join(', ') || undefined;
    let currentSessionId = activeSessionId;
    const ownerId = user?.uid || 'guest';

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
          const dataLine = block
            .split('\n')
            .find((l) => l.startsWith('data: '));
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
            throw new Error(event.error || 'Advisory stream error.');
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
        } else if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
          setErrorBanner('The AI service is temporarily unavailable. Please try again.');
        } else if (lower.includes('auth') || lower.includes('401')) {
          setErrorBanner('Please sign in again to continue.');
        } else {
          setErrorBanner(rawMsg || 'The AI service is temporarily unavailable. Please try again.');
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
    setActiveServiceId('engineering-solutions');
    setCalculationContext({ title, summary });
    navigateToTab('workspace', 'engineering-solutions');
  };

  const handleSaveAssessment = async (payload: {
    title: string;
    type: 'pump_hydraulics' | 'roi_tco';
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

  const corporateNavItems: {
    id: WorkspaceTab;
    label: string;
    active: boolean;
  }[] = [
    { id: 'home', label: copy.nav.home, active: activeTab === 'home' },
    { id: 'about', label: copy.nav.about, active: activeTab === 'about' },
    {
      id: 'services',
      label: copy.nav.services,
      active: activeTab === 'services' || activeTab === 'service-detail',
    },
    { id: 'solutions', label: copy.nav.solutions, active: activeTab === 'solutions' },
    { id: 'products', label: copy.nav.products, active: activeTab === 'products' },
    { id: 'industries', label: copy.nav.industries, active: activeTab === 'industries' },
    { id: 'technologies', label: copy.nav.technologies, active: activeTab === 'technologies' },
    { id: 'insights', label: copy.nav.insights, active: activeTab === 'insights' },
    { id: 'contact', label: copy.nav.contact, active: activeTab === 'contact' },
  ];

  const workspaceToolItems: {
    id: WorkspaceTab;
    label: string;
    active: boolean;
  }[] = [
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
    onStartConsultation: handleStartConsultation,
    onOpenServiceDetail: handleOpenServiceDetail,
    onNavigateTab: (tab: WorkspaceTab) => navigateToTab(tab),
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA] dark:bg-slate-950 text-[#102747] dark:text-slate-100">
      {/* Official VALNUSA White Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white text-[#102747] border-b border-[#DCE4EE] shadow-[0_1px_2px_rgba(16,39,71,0.04)] flex items-center justify-between gap-3 shrink-0">
        {/* Zone 1: Official VALNUSA Logo (Original Color / Transparent on White) */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateToTab('home');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147FA8] rounded-md py-1"
          aria-label="VALNUSA — Powered by Excellence Home"
        >
          <ValnusaBrandMark variant="header" compact />
        </a>

        {/* Zone 2: Desktop Single-Line Corporate Navigation (xl+) */}
        <nav
          className="hidden xl:flex items-center gap-3.5 text-[13px] font-medium"
          aria-label="Primary Navigation"
        >
          {corporateNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToTab(item.id)}
              className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                item.active
                  ? 'border-[#147FA8] text-[#102747] font-semibold'
                  : 'border-transparent text-[#526477] hover:text-[#102747] hover:border-[#DCE4EE]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary CTA (Talk to AI Agent) + EN|ID + Tools + Account + Hamburger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleStartConsultation({ serviceId: activeServiceId })}
            className={`inline-flex items-center justify-center px-3 sm:px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'workspace'
                ? 'bg-[#102747] text-white'
                : 'bg-[#147FA8] text-white hover:bg-[#116b8e]'
            }`}
          >
            {copy.nav.consultation}
          </button>

          {/* Language Toggle EN | ID */}
          <div
            className="hidden sm:inline-flex items-center rounded-lg border border-[#DCE4EE] p-0.5 bg-[#F4F7FA]"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => handleToggleSiteLang('en')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                siteLang === 'en'
                  ? 'bg-[#102747] text-white'
                  : 'text-[#526477] hover:text-[#102747]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleToggleSiteLang('id')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                siteLang === 'id'
                  ? 'bg-[#102747] text-white'
                  : 'text-[#526477] hover:text-[#102747]'
              }`}
            >
              ID
            </button>
          </div>

          {/* Desktop Workspace Tools Dropdown (xl+) */}
          <div className="hidden xl:block relative" ref={toolsDropdownRef}>
            <button
              type="button"
              onClick={() => setToolsMenuOpen((o) => !o)}
              aria-expanded={toolsMenuOpen}
              className={`inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                workspaceToolItems.some((t) => t.active)
                  ? 'border-[#147FA8] text-[#147FA8] bg-[#F4F7FA]'
                  : 'border-[#DCE4EE] text-[#102747] hover:bg-[#F4F7FA]'
              }`}
            >
              <span>Workspace</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {toolsMenuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-slate-900 border border-[#DCE4EE] dark:border-slate-800 shadow-lg py-1.5 z-50">
                {workspaceToolItems.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => navigateToTab(tool.id)}
                    className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors ${
                      tool.active
                        ? 'bg-[#F4F7FA] dark:bg-slate-800 text-[#147FA8] dark:text-[#20B9D2]'
                        : 'text-[#102747] dark:text-slate-200 hover:bg-[#F4F7FA] dark:hover:bg-slate-800'
                    }`}
                  >
                    {tool.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Account Action */}
          <div className="hidden sm:flex items-center">
            {!authReady ? (
              <span className="text-xs text-[#526477] px-2">...</span>
            ) : user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] text-[#102747] hover:bg-[#F4F7FA] transition-colors whitespace-nowrap shrink-0"
                title={user.email || undefined}
              >
                <UserIcon className="w-3.5 h-3.5 text-[#147FA8]" />
                <span>{copy.nav.signOut}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="inline-flex items-center justify-center px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-[#DCE4EE] text-[#102747] hover:bg-[#F4F7FA] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.signIn}
              </button>
            )}
          </div>

          {/* Mobile / Tablet Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="xl:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#102747] hover:bg-[#F4F7FA] transition-colors"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white text-[#102747] border-b border-[#DCE4EE] shadow-md px-4 py-4 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#DCE4EE]">
            <div
              className="inline-flex items-center rounded-lg border border-[#DCE4EE] p-0.5 bg-[#F4F7FA]"
              role="group"
              aria-label="Mobile Language switch"
            >
              <button
                type="button"
                onClick={() => handleToggleSiteLang('en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                  siteLang === 'en' ? 'bg-[#102747] text-white' : 'text-[#526477]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleToggleSiteLang('id')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                  siteLang === 'id' ? 'bg-[#102747] text-white' : 'text-[#526477]'
                }`}
              >
                ID
              </button>
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-[#DCE4EE] text-[#102747]"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#147FA8]" />
                <span>{copy.nav.signOut}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="px-4 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-[#147FA8] text-white"
              >
                {copy.nav.signIn}
              </button>
            )}
          </div>

          <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1" aria-label="Mobile Navigation">
            {corporateNavItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToTab(item.id)}
                className={`text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-[#147FA8] text-white'
                    : 'text-[#102747] hover:bg-[#F4F7FA]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#DCE4EE]">
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#147FA8]">
              {siteLang === 'id' ? 'Perangkat Kerja & Konsultasi' : 'Workspace Tools'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {workspaceToolItems.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => navigateToTab(tool.id)}
                  className={`text-left px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium transition-colors ${
                    tool.active
                      ? 'bg-[#102747] text-white'
                      : 'text-[#526477] hover:bg-[#F4F7FA] hover:text-[#102747]'
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#DCE4EE]">
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#147FA8]">
              {siteLang === 'id' ? 'Modul Layanan' : 'Service Modules'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {SERVICE_MODULES.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleOpenServiceDetail(svc.id)}
                  className="text-left px-3 py-2 min-h-[40px] rounded-lg text-xs text-[#526477] hover:bg-[#F4F7FA] hover:text-[#102747] transition-colors"
                >
                  {svc.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {activeTab === 'home' && (
          <HomepageView
            siteLang={siteLang}
            onNavigateTab={(tab) => navigateToTab(tab)}
            onOpenServiceDetail={handleOpenServiceDetail}
            onStartConsultation={handleStartConsultation}
          />
        )}

        {activeTab === 'about' && <AboutUsView {...sharedSectionProps} />}
        {activeTab === 'services' && <ServicesOverviewView {...sharedSectionProps} />}
        {activeTab === 'service-detail' && (
          <ServiceDetailView
            serviceId={activeServiceId}
            siteLang={siteLang}
            onSelectServiceDetail={handleOpenServiceDetail}
            onStartConsultation={(svcId) => handleStartConsultation({ serviceId: svcId })}
            onBackToServices={() => navigateToTab('services')}
          />
        )}
        {activeTab === 'solutions' && <SolutionsView {...sharedSectionProps} />}
        {activeTab === 'products' && <ProductsView {...sharedSectionProps} />}
        {activeTab === 'industries' && <IndustriesView {...sharedSectionProps} />}
        {activeTab === 'technologies' && <TechnologiesView {...sharedSectionProps} />}
        {activeTab === 'insights' && <ProjectsInsightsView {...sharedSectionProps} />}
        {activeTab === 'contact' && <ContactUsView {...sharedSectionProps} />}

        {activeTab === 'workspace' && (
          <AdvisoryConsole
            activeServiceId={activeServiceId}
            onSelectService={handleOpenServiceWorkspace}
            onBackHome={() => navigateToTab('home')}
            onOpenCalculators={() => navigateToTab('calculators')}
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
            onSelectSession={(id) => void handleSelectSession(id)}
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
          />
        )}

        {activeTab === 'calculators' && (
          <EngineeringCalculators
            industry={industry}
            isAuthenticated={Boolean(user)}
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
          />
        )}

        {activeTab === 'cases' && (
          <SavedCasesView
            isAuthenticated={Boolean(user)}
            isLoading={dataLoading}
            sessions={sessions}
            assessments={assessments}
            onSignIn={() => void handleSignIn()}
            onOpenSession={(id) => void handleSelectSession(id)}
            onDeleteSession={handleDeleteSession}
            onAnalyzeAssessment={handleAnalyzeSavedAssessment}
            onDeleteAssessment={handleDeleteAssessment}
            onStartNewConsultation={() => {
              handleNewSession();
              handleStartConsultation({ serviceId: 'technical-assistant' });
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

      {/* Official VALNUSA Deep Navy Blue Footer */}
      <footer className="bg-[#102747] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <ValnusaBrandMark variant="footer" compact />
            <div className="space-y-0.5 sm:border-l sm:border-white/15 sm:pl-4">
              <div className="text-xs text-slate-200 font-medium">
                Industrial Technology &amp; Engineering Solutions
              </div>
              <div className="text-[11px] text-slate-300">
                Integrated Intelligence for Industrial Excellence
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
              onClick={() => navigateToTab('services')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.services}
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
              onClick={() => navigateToTab('products')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.products}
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
              onClick={() => navigateToTab('insights')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.insights}
            </button>
            <button
              type="button"
              onClick={() => navigateToTab('contact')}
              className="hover:text-white transition-colors"
            >
              {copy.nav.contact}
            </button>
            <button
              type="button"
              onClick={() => handleStartConsultation({ serviceId: 'technical-assistant' })}
              className="text-[#20B9D2] font-semibold hover:text-white transition-colors"
            >
              {copy.nav.consultation}
            </button>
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
