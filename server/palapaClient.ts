import { createHmac } from 'node:crypto';
import { GoogleGenAI, ThinkingLevel, Type, type Content, type Part } from '@google/genai';
import {
  buildReportComposerPrompt,
  buildValnusaSystemInstruction,
  type AccessTier,
  type AdvisoryMode,
  type LanguagePreference,
  type OutputFormat,
} from './vtbaPrompt.ts';

export interface PalapaAttachmentInput {
  name: string;
  mimeType: string;
  data: string;
}

export interface PalapaStreamEnvelope {
  callerUid: string | null;
  userEmail: string | null;
  accessTier: AccessTier;
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  outputFormat: OutputFormat;
  userMessage: string;
  history: { role: 'user' | 'advisor'; content: string }[];
  attachments: PalapaAttachmentInput[];
  calculationContext: string | null;
  enterpriseContext: string | null;
  organizationId: string | null;
  plantId: string | null;
  assetId: string | null;
}

export type PalapaContextType =
  | 'general'
  | 'troubleshooting'
  | 'maintenance'
  | 'asset_health'
  | 'reliability'
  | 'process_engineering'
  | 'calculation'
  | 'document_qa'
  | 'safety_review';

export interface PalapaChatRequestEnvelope {
  message: string;
  user_id: string;
  organization_id: string;
  user_role: string;
  context_type: PalapaContextType;
  plant_id?: string | null;
  asset_id?: string | null;
  conversation_id?: string;
  authorized_context?: Record<string, unknown> | null;
  page_context?: string | null;
  language?: 'en' | 'id' | 'auto';
}

export interface PalapaChatSourceItem {
  title?: string;
  document?: string;
  section?: string;
  excerpt?: string;
  type?: string;
}

export interface PalapaChatResponsePayload {
  answer: string;
  summary: string;
  sources: (string | PalapaChatSourceItem)[];
  insights: string[];
  recommended_actions: string[];
  assumptions: string[];
  limitations: string[];
  conversation_id: string;
  engine: 'external_palapa_api' | 'local_preview_engine';
  upstreamConfigured: boolean;
  upstreamReachable: boolean;
  upstreamStatus: 'connected' | 'not_configured' | 'unreachable' | 'error';
}

export interface PalapaHealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  agent: string;
  vendor: string;
  mode: 'external_palapa_api' | 'local_palapa_engine';
  externalConfigured: boolean;
  upstreamConfigured: boolean;
  upstreamReachable: boolean;
  upstreamStatus: 'connected' | 'not_configured' | 'unreachable' | 'error';
  localFallbackEnabled: boolean;
  localPreviewAvailable: boolean;
  model: string;
  capabilities?: Record<string, unknown> | null;
  timestamp: string;
}

let cachedAiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!cachedAiClient) {
    cachedAiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAiClient;
}

export function getPalapaConfig() {
  const baseUrl = (process.env.PALAPA_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const serviceApiKey = (
    process.env.PALAPA_SERVICE_API_KEY ||
    process.env.PALAPA_API_KEY ||
    ''
  ).trim();
  const apiKey = (process.env.PALAPA_API_KEY || '').trim();
  const authSecret = (process.env.VALNUSA_AUTH_SECRET || '').trim();
  const timeoutMsRaw = Number(process.env.PALAPA_API_TIMEOUT_MS || 30000);
  const timeoutMs = Number.isFinite(timeoutMsRaw) && timeoutMsRaw >= 3000 ? timeoutMsRaw : 30000;
  const fallbackEnabled = process.env.PALAPA_FALLBACK_LOCAL_GEMINI !== 'false';
  return { baseUrl, serviceApiKey, apiKey, authSecret, timeoutMs, fallbackEnabled };
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function buildPalapaAuthHeaders(envelope?: {
  user_id?: string;
  organization_id?: string;
  user_role?: string;
}): Record<string, string> {
  const cfg = getPalapaConfig();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Valnusa-Source': 'valnusa-corporate-website',
  };

  if (cfg.serviceApiKey) {
    headers['X-Palapa-Service-Key'] = cfg.serviceApiKey;
  }

  if (cfg.authSecret) {
    const nowSec = Math.floor(Date.now() / 1000);
    const headerPart = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payloadPart = base64UrlEncode(
      JSON.stringify({
        sub: envelope?.user_id || 'usr-valnusa-visitor',
        organization_id: envelope?.organization_id || 'standalone',
        user_role: envelope?.user_role || 'Corporate Visitor',
        iss: 'valnusa-platform',
        aud: 'palapa-intelligence',
        iat: nowSec,
        exp: nowSec + 120,
      })
    );
    const signature = base64UrlEncode(
      createHmac('sha256', cfg.authSecret).update(`${headerPart}.${payloadPart}`).digest()
    );
    headers.Authorization = `Bearer ${headerPart}.${payloadPart}.${signature}`;
  } else if (cfg.apiKey) {
    headers.Authorization = `Bearer ${cfg.apiKey}`;
  }

  return headers;
}

export function checkPalapaHealth(): PalapaHealthStatus {
  const cfg = getPalapaConfig();
  const externalConfigured = Boolean(cfg.baseUrl && (cfg.serviceApiKey || cfg.authSecret || cfg.apiKey));
  const localPreviewAvailable = Boolean(process.env.GEMINI_API_KEY && cfg.fallbackEnabled);
  return {
    status: externalConfigured || localPreviewAvailable ? 'ok' : 'degraded',
    service: 'PALAPA Intelligence Proxy',
    agent: 'Mr. Palapa',
    vendor: 'VALNUSA',
    mode: externalConfigured ? 'external_palapa_api' : 'local_palapa_engine',
    externalConfigured,
    upstreamConfigured: Boolean(cfg.baseUrl),
    upstreamReachable: false,
    upstreamStatus: cfg.baseUrl ? 'unreachable' : 'not_configured',
    localFallbackEnabled: cfg.fallbackEnabled,
    localPreviewAvailable,
    model: 'gemini-4-hydrogen',
    capabilities: null,
    timestamp: new Date().toISOString(),
  };
}

export async function checkPalapaHealthAsync(): Promise<PalapaHealthStatus> {
  const cfg = getPalapaConfig();
  const base = checkPalapaHealth();
  if (!cfg.baseUrl) {
    return base;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(cfg.timeoutMs, 4000));
    const resp = await fetch(`${cfg.baseUrl}/api/palapa/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: buildPalapaAuthHeaders(),
    });
    clearTimeout(timer);

    if (resp.ok) {
      const upstream = (await resp.json().catch(() => ({}))) as {
        capabilities?: Record<string, unknown>;
        aiConfigured?: boolean;
      };
      return {
        ...base,
        status: 'ok',
        upstreamReachable: true,
        upstreamStatus: 'connected',
        capabilities: upstream.capabilities ?? null,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      ...base,
      status: base.localPreviewAvailable ? 'ok' : 'degraded',
      upstreamReachable: false,
      upstreamStatus: 'error',
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      ...base,
      status: base.localPreviewAvailable ? 'ok' : 'degraded',
      upstreamReachable: false,
      upstreamStatus: 'unreachable',
      timestamp: new Date().toISOString(),
    };
  }
}

export function parseUpstreamAiError(err: unknown): {
  statusCode: number;
  message: string;
  isTransient: boolean;
} {
  const raw = err instanceof Error ? err.message : String(err || 'Upstream AI service error.');
  let code =
    typeof (err as { status?: unknown })?.status === 'number'
      ? Number((err as { status?: unknown }).status)
      : 500;
  let innerMsg = raw;

  for (let depth = 0; depth < 2; depth++) {
    const trimmed = innerMsg.trim();
    if (!trimmed.startsWith('{')) break;
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { code?: number; message?: string; status?: string };
        code?: number;
        message?: string;
      };
      const errObj = parsed.error || parsed;
      if (typeof errObj.code === 'number') code = errObj.code;
      if (typeof errObj.message === 'string' && errObj.message.trim()) {
        innerMsg = errObj.message;
      } else {
        break;
      }
    } catch {
      break;
    }
  }

  const lower = innerMsg.toLowerCase();
  if (code === 503 || lower.includes('high demand') || lower.includes('unavailable')) {
    return {
      statusCode: 503,
      isTransient: true,
      message:
        'PALAPA Intelligence Engine is temporarily experiencing high demand (503). Please wait a few seconds and try again.',
    };
  }
  if (code === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      statusCode: 429,
      isTransient: true,
      message:
        'PALAPA request rate or quota limit reached (429). Please wait a moment and try again.',
    };
  }
  if ((code === 400 || code === 403) && (lower.includes('api key') || lower.includes('permission_denied'))) {
    return {
      statusCode: code,
      isTransient: false,
      message:
        'PALAPA Intelligence credentials could not be authorized. Check server environment configuration.',
    };
  }

  return {
    statusCode: code >= 400 && code < 600 ? code : 500,
    isTransient: code >= 500 && code < 600,
    message: innerMsg.slice(0, 500),
  };
}

async function withRetry<T>(
  operation: () => Promise<T>,
  abortFlag?: { aborted: boolean }
): Promise<T> {
  const delaysMs = [900, 2200];
  let lastErr: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    if (abortFlag?.aborted) {
      throw lastErr || new Error('Request cancelled.');
    }
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      const parsed = parseUpstreamAiError(err);
      if (!parsed.isTransient || attempt === delaysMs.length || abortFlag?.aborted) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delaysMs[attempt]));
    }
  }
  throw lastErr;
}

export async function streamPalapaAdvisory(
  envelope: PalapaStreamEnvelope,
  abortFlag: { aborted: boolean },
  onEvent: (payload: Record<string, unknown>) => void
): Promise<void> {
  const cfg = getPalapaConfig();

  // 1. Primary path: Dedicated external PALAPA Intelligence API when configured
  if (cfg.baseUrl && cfg.apiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
      const resp = await fetch(`${cfg.baseUrl}/v1/mr-palapa/advise/stream`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
          'X-Valnusa-Source': 'valnusa-enterprise-mvp',
        },
        body: JSON.stringify({
          agent: 'mr_palapa',
          callerUid: envelope.callerUid,
          accessTier: envelope.accessTier,
          mode: envelope.mode,
          industry: envelope.industry,
          language: envelope.language,
          outputFormat: envelope.outputFormat,
          organizationId: envelope.organizationId,
          plantId: envelope.plantId,
          assetId: envelope.assetId,
          enterpriseContext: envelope.enterpriseContext,
          calculationContext: envelope.calculationContext,
          message: envelope.userMessage,
          history: envelope.history.slice(-16),
          attachments: envelope.attachments,
        }),
      });
      clearTimeout(timer);

      if (resp.ok && resp.body) {
        onEvent({
          type: 'meta',
          accessTier: envelope.accessTier,
          mode: envelope.mode,
          engine: 'external_palapa_api',
        });
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        while (!abortFlag.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() || '';
          for (const block of blocks) {
            const dataLine = block.split('\n').find((l) => l.startsWith('data: '));
            if (!dataLine) continue;
            const raw = dataLine.slice(6).trim();
            if (!raw || raw === '[DONE]') continue;
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            if (parsed.type === 'chunk' && typeof parsed.text === 'string') {
              onEvent({ type: 'chunk', text: parsed.text });
            } else if (typeof parsed.delta === 'string') {
              onEvent({ type: 'chunk', text: parsed.delta });
            }
          }
        }
        onEvent({ type: 'done', accessTier: envelope.accessTier, engine: 'external_palapa_api' });
        return;
      }

      if (!cfg.fallbackEnabled) {
        throw new Error(`PALAPA Intelligence API returned HTTP ${resp.status}`);
      }
      console.warn(`External PALAPA API returned ${resp.status}; falling back to local PALAPA engine.`);
    } catch (extErr) {
      if (!cfg.fallbackEnabled) throw extErr;
      console.warn('External PALAPA API unreachable; using local PALAPA engine fallback.');
    }
  }

  // 2. Local PALAPA Engine execution path (Gemini 4 Hydrogen + VALNUSA Enterprise Envelope)
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Neither PALAPA_API_BASE_URL/PALAPA_API_KEY nor GEMINI_API_KEY is configured on the server.');
  }

  const systemInstruction = buildValnusaSystemInstruction({
    accessTier: envelope.accessTier,
    mode: envelope.mode,
    industry: envelope.industry,
    language: envelope.language,
    outputFormat: envelope.outputFormat,
    userEmail: envelope.userEmail,
    calculationContext: envelope.calculationContext,
    enterpriseContext: envelope.enterpriseContext,
  });

  const contents: Content[] = [];
  for (const item of envelope.history.slice(-16)) {
    if (!item || typeof item.content !== 'string' || !item.content.trim()) continue;
    contents.push({
      role: item.role === 'advisor' ? 'model' : 'user',
      parts: [{ text: item.content.slice(0, 24000) }],
    });
  }

  const currentParts: Part[] = [];
  for (const att of envelope.attachments) {
    currentParts.push({
      inlineData: {
        mimeType: att.mimeType,
        data: att.data,
      },
    });
  }

  if (envelope.userMessage) {
    currentParts.push({ text: envelope.userMessage.slice(0, 24000) });
  } else {
    currentParts.push({
      text: 'Please analyze the attached technical image or document according to Section 11 (Image & Document Analysis).',
    });
  }

  contents.push({ role: 'user', parts: currentParts });

  const thinkingLevel = envelope.mode === 'assistant' ? ThinkingLevel.LOW : ThinkingLevel.HIGH;
  const stream = await withRetry(
    () =>
      getAiClient().models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel },
        },
      }),
    abortFlag
  );

  onEvent({
    type: 'meta',
    accessTier: envelope.accessTier,
    mode: envelope.mode,
    engine: 'local_palapa_engine',
  });

  for await (const chunk of stream) {
    if (abortFlag.aborted) break;
    if (chunk.text) {
      onEvent({ type: 'chunk', text: chunk.text });
    }
  }

  onEvent({
    type: 'done',
    accessTier: envelope.accessTier,
    engine: 'local_palapa_engine',
  });
}

export async function composePalapaReport(params: {
  accessTier: AccessTier;
  userEmail: string | null;
  reportType: string;
  industry: string;
  clientName: string;
  language: LanguagePreference;
  transcript: string;
  calculationContext: string | null;
  enterpriseContext: string | null;
}): Promise<Record<string, unknown>> {
  const cfg = getPalapaConfig();

  if (cfg.baseUrl && cfg.apiKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
      const resp = await fetch(`${cfg.baseUrl}/v1/reports/compose`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify(params),
      });
      clearTimeout(timer);
      if (resp.ok) {
        const payload = (await resp.json()) as { report?: Record<string, unknown> };
        if (payload.report) return payload.report;
      }
      if (!cfg.fallbackEnabled) {
        throw new Error(`PALAPA Report API returned HTTP ${resp.status}`);
      }
    } catch (extErr) {
      if (!cfg.fallbackEnabled) throw extErr;
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  const prompt = buildReportComposerPrompt({
    reportType: params.reportType,
    industry: params.industry,
    clientName: params.clientName,
    language: params.language,
    conversationTranscript: params.transcript.slice(0, 40000),
    calculationContext: params.calculationContext,
  });

  const response = await withRetry(() =>
    getAiClient().models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: buildValnusaSystemInstruction({
          accessTier: params.accessTier,
          mode: 'integrated',
          industry: params.industry,
          language: params.language,
          outputFormat: 'standard',
          userEmail: params.userEmail,
          enterpriseContext: params.enterpriseContext,
        }),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Formal report title.' },
            executiveSummary: {
              type: Type.STRING,
              description: 'Concise executive summary distinguishing facts, assumptions, and recommendations.',
            },
            missingInformation: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Material missing data or verification requirements.',
            },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ['heading', 'body'],
              },
              description: 'Ordered report body sections matching the selected report structure.',
            },
            disclaimer: {
              type: Type.STRING,
              description: 'Technical disclaimer noting preliminary AI advisory status.',
            },
          },
          required: ['title', 'executiveSummary', 'missingInformation', 'sections', 'disclaimer'],
        },
      },
    })
  );

  const rawJson = (response.text || '{}').trim();
  return JSON.parse(rawJson) as Record<string, unknown>;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

export async function sendPalapaChat(
  envelope: PalapaChatRequestEnvelope,
  enterpriseContextText?: string | null
): Promise<PalapaChatResponsePayload> {
  const cfg = getPalapaConfig();
  const convId =
    envelope.conversation_id && /^[a-zA-Z0-9_-]{4,128}$/.test(envelope.conversation_id)
      ? envelope.conversation_id
      : `conv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

  let upstreamErrorNote: 'not_configured' | 'unreachable' | 'error' = cfg.baseUrl
    ? 'unreachable'
    : 'not_configured';

  if (cfg.baseUrl) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), cfg.timeoutMs);
      const upstreamBody: Record<string, unknown> = {
        message: envelope.message,
        user_id: envelope.user_id,
        organization_id: envelope.organization_id,
        user_role: envelope.user_role,
        context_type: envelope.context_type,
        conversation_id: convId,
      };
      if (envelope.plant_id) upstreamBody.plant_id = envelope.plant_id;
      if (envelope.asset_id) upstreamBody.asset_id = envelope.asset_id;
      if (envelope.authorized_context) {
        upstreamBody.authorized_context = envelope.authorized_context;
      }

      const resp = await fetch(`${cfg.baseUrl}/api/palapa/chat`, {
        method: 'POST',
        signal: controller.signal,
        headers: buildPalapaAuthHeaders(envelope),
        body: JSON.stringify(upstreamBody),
      });
      clearTimeout(timer);

      if (resp.ok) {
        const data = (await resp.json()) as Record<string, unknown>;
        return {
          answer: typeof data.answer === 'string' ? data.answer : '',
          summary: typeof data.summary === 'string' ? data.summary : '',
          sources: Array.isArray(data.sources) ? (data.sources as (string | PalapaChatSourceItem)[]) : [],
          insights: asStringArray(data.insights),
          recommended_actions: asStringArray(data.recommended_actions),
          assumptions: asStringArray(data.assumptions),
          limitations: asStringArray(data.limitations),
          conversation_id:
            typeof data.conversation_id === 'string' && data.conversation_id
              ? data.conversation_id
              : convId,
          engine: 'external_palapa_api',
          upstreamConfigured: true,
          upstreamReachable: true,
          upstreamStatus: 'connected',
        };
      }

      upstreamErrorNote = 'error';
      if (!cfg.fallbackEnabled) {
        const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
        const err = new Error(
          errPayload.error || `PALAPA Intelligence API returned HTTP ${resp.status}.`
        ) as Error & { statusCode?: number };
        err.statusCode = resp.status >= 400 && resp.status < 600 ? resp.status : 502;
        throw err;
      }
      console.warn(`External /api/palapa/chat returned ${resp.status}; using local preview fallback.`);
    } catch (err) {
      if (!cfg.fallbackEnabled) {
        const wrapped = (err instanceof Error ? err : new Error('PALAPA API unreachable')) as Error & {
          statusCode?: number;
        };
        if (!wrapped.statusCode) wrapped.statusCode = 503;
        throw wrapped;
      }
      console.warn('External /api/palapa/chat unreachable; falling back to local preview.');
    }
  }

  if (!cfg.fallbackEnabled || !process.env.GEMINI_API_KEY) {
    const err = new Error(
      cfg.baseUrl
        ? 'PALAPA Intelligence API is currently unreachable and local fallback is disabled.'
        : 'PALAPA_API_BASE_URL is not configured and local preview fallback is unavailable.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  const pageLine = envelope.page_context
    ? `\nACTIVE CORPORATE PAGE CONTEXT: ${envelope.page_context}`
    : '';
  const systemInstruction = buildValnusaSystemInstruction({
    accessTier: envelope.organization_id === 'standalone' ? 'external' : 'internal_verified',
    mode: 'assistant',
    industry: 'Industrial Maintenance & Reliability',
    language: envelope.language || 'auto',
    outputFormat: 'standard',
    enterpriseContext: enterpriseContextText || null,
  });

  const response = await withRetry(() =>
    getAiClient().models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Respond concisely and helpfully as Mr. Palapa (floating assistant on the VALNUSA corporate website). Context type: ${envelope.context_type}.${pageLine}\n\nUser question:\n${envelope.message}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer: {
              type: Type.STRING,
              description: 'Clear, helpful response grounded in industrial maintenance, reliability engineering, or VALNUSA capabilities.',
            },
            summary: {
              type: Type.STRING,
              description: '1-2 sentence executive takeaway.',
            },
            sources: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Applicable standards or corporate pages referenced (only real ones, empty if none).',
            },
            insights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Concise engineering or reliability insights.',
            },
            recommended_actions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Concrete next steps for the user or engineering team.',
            },
            assumptions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Assumptions made when operating parameters are not yet supplied.',
            },
            limitations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Missing site data or limitations of preliminary guidance.',
            },
          },
          required: [
            'answer',
            'summary',
            'sources',
            'insights',
            'recommended_actions',
            'assumptions',
            'limitations',
          ],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text || '{}').trim()) as Record<string, unknown>;
  return {
    answer: typeof parsed.answer === 'string' ? parsed.answer : '',
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    sources: asStringArray(parsed.sources),
    insights: asStringArray(parsed.insights),
    recommended_actions: asStringArray(parsed.recommended_actions),
    assumptions: asStringArray(parsed.assumptions),
    limitations: asStringArray(parsed.limitations),
    conversation_id: convId,
    engine: 'local_preview_engine',
    upstreamConfigured: Boolean(cfg.baseUrl),
    upstreamReachable: false,
    upstreamStatus: upstreamErrorNote,
  };
}
