import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchPalapaHealth,
  sendFloatingPalapaChat,
  type PalapaFloatingContextType,
  type PalapaHealthStatus,
} from '../../lib/enterpriseApi';
import { auth } from '../../lib/firebase';
import type { SiteLanguage, SolutionId, WorkspaceTab } from '../../types/vtba';
import {
  getContextualGreeting,
  getContextualStarterPrompts,
  getPageContextLabel,
  mapTabToDefaultContextType,
  type MrPalapaAnimationState,
  type MrPalapaPromptSuggestion,
  type MrPalapaSpeechState,
} from './MrPalapaAnimationController';
import { MrPalapaAvatar } from './MrPalapaAvatar';
import { MrPalapaChatPanel, type FloatingChatMessage } from './MrPalapaChatPanel';
import { MrPalapaSpeechBubble } from './MrPalapaSpeechBubble';

const MUTE_GREETINGS_STORAGE_KEY = 'valnusa_mr_palapa_mute_greetings';
const THREAD_STORAGE_KEY = 'valnusa_mr_palapa_floating_thread';

interface MrPalapaFloatingWidgetProps {
  activeTab: WorkspaceTab;
  siteLang: SiteLanguage;
  hidden?: boolean;
  organizationId?: string | null;
  plantId?: string | null;
  assetId?: string | null;
  activeAssetLabel?: string | null;
  onOpenFullWorkspace?: () => void;
  onNavigateTab?: (
    tab: WorkspaceTab,
    opts?: {
      hubTab?: 'overview' | 'products' | 'technologies' | 'integrated';
      solutionId?: SolutionId | null;
    }
  ) => void;
}

function makeMessageId(): string {
  return `mp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const MrPalapaFloatingWidget: React.FC<MrPalapaFloatingWidgetProps> = ({
  activeTab,
  siteLang,
  hidden = false,
  organizationId,
  plantId,
  assetId,
  activeAssetLabel,
  onOpenFullWorkspace,
  onNavigateTab,
}) => {
  const isId = siteLang === 'id';
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [contextType, setContextType] = useState<PalapaFloatingContextType>(() =>
    mapTabToDefaultContextType(activeTab)
  );
  const [messages, setMessages] = useState<FloatingChatMessage[]>(() => {
    try {
      const raw = window.sessionStorage.getItem(THREAD_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as FloatingChatMessage[];
        if (Array.isArray(parsed)) return parsed.slice(-24);
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [health, setHealth] = useState<PalapaHealthStatus | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);
  const [animationState, setAnimationState] = useState<MrPalapaAnimationState>('idle');

  const [muteGreetings, setMuteGreetings] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MUTE_GREETINGS_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [bubbleDismissedOnTab, setBubbleDismissedOnTab] = useState<WorkspaceTab | null>(null);
  const [isBubbleHovered, setIsBubbleHovered] = useState(false);
  const [isReadyForBubble, setIsReadyForBubble] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);

  const stateTimerRef = useRef<number | null>(null);

  // Dragging offset (relative to bottom-right dock)
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  const scheduleReturnToIdle = useCallback((delayMs: number) => {
    if (stateTimerRef.current !== null) {
      window.clearTimeout(stateTimerRef.current);
    }
    stateTimerRef.current = window.setTimeout(() => {
      setAnimationState('idle');
      stateTimerRef.current = null;
    }, delayMs);
  }, []);

  useEffect(() => {
    return () => {
      if (stateTimerRef.current !== null) {
        window.clearTimeout(stateTimerRef.current);
      }
    };
  }, []);

  // Load real health status on mount and when chat opens
  const refreshHealth = useCallback(async () => {
    try {
      const status = await fetchPalapaHealth();
      setHealth(status);
    } catch {
      setHealth({
        status: 'degraded',
        mode: 'local_palapa_engine',
        externalConfigured: false,
        upstreamConfigured: false,
        upstreamReachable: false,
        upstreamStatus: 'unreachable',
        localFallbackEnabled: false,
        localPreviewAvailable: false,
        model: 'gemini-4-hydrogen',
      });
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    if (isChatOpen) {
      void refreshHealth();
    }
  }, [isChatOpen, refreshHealth]);

  // Persist visitor conversation across corporate page navigation within the session
  useEffect(() => {
    try {
      window.sessionStorage.setItem(THREAD_STORAGE_KEY, JSON.stringify(messages.slice(-24)));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  // Sync default context type softly when switching pages (if user hasn't started chatting yet)
  useEffect(() => {
    if (messages.length === 0) {
      setContextType(mapTabToDefaultContextType(activeTab));
    }
  }, [activeTab, messages.length]);

  // Delay non-intrusive greeting prompt appearance (>= 10s dwell on site)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsReadyForBubble(true);
    }, 10500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (
      !isReadyForBubble ||
      hidden ||
      isChatOpen ||
      muteGreetings ||
      bubbleDismissedOnTab === activeTab
    ) {
      setBubbleVisible(false);
      return;
    }

    const showTimer = window.setTimeout(() => {
      setBubbleVisible(true);
      setAnimationState((prev) => (prev === 'thinking' ? prev : 'greeting'));
    }, 1200);

    return () => window.clearTimeout(showTimer);
  }, [isReadyForBubble, hidden, isChatOpen, muteGreetings, bubbleDismissedOnTab, activeTab]);

  // Pointer drag support for repositioning avatar cleanly within viewport
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.active) return;
      const dx = e.clientX - dragStateRef.current.startX;
      const dy = e.clientY - dragStateRef.current.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        dragStateRef.current.moved = true;
      }
      const nextX = Math.max(-window.innerWidth + 140, Math.min(20, dragStateRef.current.originX + dx));
      const nextY = Math.max(-window.innerHeight + 180, Math.min(20, dragStateRef.current.originY + dy));
      setDragOffset({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      dragStateRef.current.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleAvatarPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isChatOpen) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
  };

  const handleAvatarClick = () => {
    if (dragStateRef.current.moved) {
      dragStateRef.current.moved = false;
      return;
    }
    setBubbleVisible(false);
    setIsChatOpen((prev) => {
      const next = !prev;
      setAnimationState(next ? 'welcome' : 'idle');
      return next;
    });
  };

  const handleSendMessage = useCallback(
    async (rawText: string, overrideContextType?: PalapaFloatingContextType) => {
      const trimmed = rawText.trim();
      if (!trimmed || sending) return;

      if (stateTimerRef.current !== null) {
        window.clearTimeout(stateTimerRef.current);
        stateTimerRef.current = null;
      }

      const effectiveContext = overrideContextType || contextType;
      if (overrideContextType) setContextType(overrideContextType);

      setIsChatOpen(true);
      setBubbleVisible(false);
      setError(null);
      setLastFailedQuery(null);
      setAnimationState('thinking');

      const userMsg: FloatingChatMessage = {
        id: makeMessageId(),
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setSending(true);

      try {
        const currentUser = auth?.currentUser || null;
        const idToken = currentUser ? await currentUser.getIdToken().catch(() => null) : null;

        const reply = await sendFloatingPalapaChat({
          message: trimmed,
          context_type: effectiveContext,
          organization_id: idToken && organizationId ? organizationId : 'standalone',
          plant_id: idToken && organizationId ? plantId : null,
          asset_id: idToken && organizationId ? assetId : null,
          conversation_id: conversationId,
          page_context: getPageContextLabel(activeTab),
          language: siteLang,
          idToken,
        });

        setConversationId(reply.conversation_id);
        setMessages((prev) => [
          ...prev,
          {
            id: makeMessageId(),
            role: 'assistant',
            content: reply.answer,
            structured: reply,
            createdAt: new Date().toISOString(),
          },
        ]);
        // Switch Mr. Palapa dynamically into presenting/explaining pose, then back to confirming/idle
        setAnimationState('explaining');
        scheduleReturnToIdle(5500);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Unable to reach Mr. Palapa service right now.';
        setError(msg);
        setLastFailedQuery(trimmed);
        setAnimationState('error');
      } finally {
        setSending(false);
      }
    },
    [
      sending,
      contextType,
      organizationId,
      plantId,
      assetId,
      conversationId,
      activeTab,
      siteLang,
      scheduleReturnToIdle,
    ]
  );

  const handleQuickNavigate = (
    tab: WorkspaceTab,
    opts?: {
      hubTab?: 'overview' | 'products' | 'technologies' | 'integrated';
      solutionId?: SolutionId | null;
    }
  ) => {
    setAnimationState('confirming');
    scheduleReturnToIdle(2000);
    onNavigateTab?.(tab, opts);
  };

  const handleSelectSuggestion = (suggestion: MrPalapaPromptSuggestion) => {
    void handleSendMessage(suggestion.prompt, suggestion.contextType);
  };

  const handleClearChat = () => {
    setMessages([]);
    setConversationId(undefined);
    setError(null);
    setLastFailedQuery(null);
    setAnimationState('welcome');
    try {
      window.sessionStorage.removeItem(THREAD_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleDisableGreetings = () => {
    setMuteGreetings(true);
    setBubbleVisible(false);
    setAnimationState('idle');
    try {
      window.localStorage.setItem(MUTE_GREETINGS_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const starterPrompts = useMemo(
    () => getContextualStarterPrompts(activeTab, siteLang, activeAssetLabel),
    [activeTab, siteLang, activeAssetLabel]
  );

  const speechState: MrPalapaSpeechState = useMemo(
    () => ({
      visible: bubbleVisible || isBubbleHovered,
      title: isId ? 'Halo! Saya Mr. Palapa' : "Hello! I'm Mr. Palapa",
      message: getContextualGreeting(activeTab, siteLang),
      variant: 'greeting',
    }),
    [bubbleVisible, isBubbleHovered, isId, activeTab, siteLang]
  );

  if (hidden) return null;

  return (
    <div
      className="pointer-events-none fixed right-3 sm:right-6 bottom-[74px] xl:bottom-6 z-40 flex flex-col items-end gap-2.5"
      style={{
        transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
      }}
    >
      {isChatOpen && (
        <MrPalapaChatPanel
          siteLang={siteLang}
          messages={messages}
          contextType={contextType}
          onChangeContextType={setContextType}
          starterPrompts={starterPrompts}
          health={health}
          sending={sending}
          animationState={animationState}
          error={error}
          lastFailedQuery={lastFailedQuery}
          activeAssetLabel={activeAssetLabel}
          onSendMessage={handleSendMessage}
          onClearChat={handleClearChat}
          onMinimize={() => {
            setIsChatOpen(false);
            setAnimationState('idle');
          }}
          onClose={() => {
            setIsChatOpen(false);
            setAnimationState('idle');
            setBubbleDismissedOnTab(activeTab);
          }}
          onOpenFullWorkspace={onOpenFullWorkspace}
          onQuickNavigate={handleQuickNavigate}
          onInputFocusOrType={() => setAnimationState('listening')}
          onInputBlurEmpty={() => setAnimationState('idle')}
        />
      )}

      {!isChatOpen && (bubbleVisible || isBubbleHovered) && (
        <div className="pointer-events-auto">
          <MrPalapaSpeechBubble
            speech={speechState}
            siteLang={siteLang}
            suggestion={starterPrompts[0] || null}
            onSelectSuggestion={handleSelectSuggestion}
            onSendMessage={(txt) => void handleSendMessage(txt)}
            onOpenChat={() => {
              setBubbleVisible(false);
              setIsChatOpen(true);
              setAnimationState('welcome');
            }}
            onDismiss={() => {
              setBubbleVisible(false);
              setBubbleDismissedOnTab(activeTab);
              setAnimationState('idle');
            }}
            onDisableGreetings={handleDisableGreetings}
            onInteractionChange={setIsBubbleHovered}
          />
        </div>
      )}

      <MrPalapaAvatar
        animationState={animationState}
        size={isChatOpen ? 56 : 74}
        isChatOpen={isChatOpen}
        label={isId ? 'Tanya Mr. Palapa' : 'Ask Mr. Palapa'}
        onPointerDown={handleAvatarPointerDown}
        onClick={handleAvatarClick}
      />
    </div>
  );
};
