import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type, type Content, type Part } from '@google/genai';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';
import { renderValnusaPdfBuffer } from './server/reportPdf.ts';
import {
  buildReportComposerPrompt,
  buildValnusaSystemInstruction,
  type AccessTier,
  type AdvisoryMode,
  type LanguagePreference,
  type OutputFormat,
} from './server/vtbaPrompt.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Firebase projectId from provisioned config (verifyIdToken needs no IAM)
interface FirebaseAppletConfig {
  projectId?: string;
}

let firebaseProjectId = '';
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      firebaseProjectId = parsed.projectId;
    }
  }
} catch (err) {
  console.error('Failed to read firebase-applet-config.json:', err);
}

const adminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId })
  : null;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const BOOTSTRAPPED_ADMIN_EMAIL = 'valnusa.solutions@gmail.com';

function isAuthorizedInternalEmail(email: string | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (normalized === BOOTSTRAPPED_ADMIN_EMAIL) return true;

  const extraEmails = (process.env.VALNUSA_INTERNAL_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (extraEmails.includes(normalized)) return true;

  const allowedDomains = (process.env.VALNUSA_INTERNAL_DOMAINS || 'valnusa.com')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const domain = normalized.split('@')[1] || '';
  return allowedDomains.includes(domain);
}

interface VerifiedCaller {
  authenticated: boolean;
  uid: string | null;
  email: string | null;
  emailVerified: boolean;
  accessTier: AccessTier;
  isAdmin: boolean;
}

async function resolveVerifiedCaller(req: Request): Promise<VerifiedCaller> {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ') || !adminApp) {
    return {
      authenticated: false,
      uid: null,
      email: null,
      emailVerified: false,
      accessTier: 'external',
      isAdmin: false,
    };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return {
      authenticated: false,
      uid: null,
      email: null,
      emailVerified: false,
      accessTier: 'external',
      isAdmin: false,
    };
  }

  try {
    const decoded: DecodedIdToken = await getAuth(adminApp).verifyIdToken(token);
    const emailVerified = Boolean(decoded.email_verified);
    const email = decoded.email || null;
    const isAdmin = emailVerified && email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL;
    const internalAuthorized = emailVerified && isAuthorizedInternalEmail(email ?? undefined);

    return {
      authenticated: true,
      uid: decoded.uid,
      email,
      emailVerified,
      accessTier: internalAuthorized ? 'internal_verified' : 'external',
      isAdmin,
    };
  } catch {
    return {
      authenticated: false,
      uid: null,
      email: null,
      emailVerified: false,
      accessTier: 'external',
      isAdmin: false,
    };
  }
}

interface AttachmentPayload {
  name: string;
  mimeType: string;
  data: string; // base64 without prefix
}

interface HistoryItem {
  role: 'user' | 'advisor';
  content: string;
}

interface AdviseRequestBody {
  message?: string;
  history?: HistoryItem[];
  mode?: AdvisoryMode;
  industry?: string;
  language?: LanguagePreference;
  outputFormat?: OutputFormat;
  attachments?: AttachmentPayload[];
  calculationContext?: string;
}

const VALID_MODES: AdvisoryMode[] = ['assistant', 'advisor', 'business', 'integrated'];
const VALID_LANGUAGES: LanguagePreference[] = ['auto', 'id', 'en'];
const VALID_FORMATS: OutputFormat[] = ['standard', 'whatsapp'];
const ALLOWED_MIME_PREFIXES = ['image/', 'application/pdf', 'text/'];

function sanitizeMimeType(mimeType: string): boolean {
  if (!mimeType || typeof mimeType !== 'string') return false;
  return ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix));
}

function parseGeminiError(err: unknown): {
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

  // Unwrap single or double-nested JSON error strings from @google/genai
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
        'The AI advisory model is temporarily experiencing high demand (503 Service Unavailable). Please wait a few seconds and try again.',
    };
  }
  if (code === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      statusCode: 429,
      isTransient: true,
      message:
        'AI request rate or quota limit reached (429). Please wait a moment and try again, or verify your key quota in Settings > Secrets.',
    };
  }
  if ((code === 400 || code === 403) && (lower.includes('api key') || lower.includes('permission_denied'))) {
    return {
      statusCode: code,
      isTransient: false,
      message:
        'Gemini API key could not be authorized. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  return {
    statusCode: code >= 400 && code < 600 ? code : 500,
    isTransient: code >= 500 && code < 600,
    message: innerMsg.slice(0, 500),
  };
}

async function withGeminiRetry<T>(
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
      const parsed = parseGeminiError(err);
      if (!parsed.isTransient || attempt === delaysMs.length || abortFlag?.aborted) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delaysMs[attempt]));
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  // Verify caller authorization tier via Firebase ID token
  app.get('/api/auth/verify-tier', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    res.json(caller);
  });

  // Streaming VALNUSA Advisory endpoint
  app.post('/api/advise/stream', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    const body = (req.body || {}) as AdviseRequestBody;

    const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 3) : [];

    if (!userMessage && attachments.length === 0) {
      res.status(400).json({ error: 'Please provide an engineering or business question, or attach a document/image.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured in the server environment.' });
      return;
    }

    const mode: AdvisoryMode = VALID_MODES.includes(body.mode as AdvisoryMode)
      ? (body.mode as AdvisoryMode)
      : 'integrated';
    const language: LanguagePreference = VALID_LANGUAGES.includes(body.language as LanguagePreference)
      ? (body.language as LanguagePreference)
      : 'auto';
    const outputFormat: OutputFormat = VALID_FORMATS.includes(body.outputFormat as OutputFormat)
      ? (body.outputFormat as OutputFormat)
      : 'standard';
    const industry =
      typeof body.industry === 'string' && body.industry.trim().length > 0
        ? body.industry.trim().slice(0, 80)
        : 'General Manufacturing';
    const calculationContext =
      typeof body.calculationContext === 'string' && body.calculationContext.trim().length > 0
        ? body.calculationContext.trim().slice(0, 6000)
        : null;

    const systemInstruction = buildValnusaSystemInstruction({
      accessTier: caller.accessTier,
      mode,
      industry,
      language,
      outputFormat,
      userEmail: caller.email,
      calculationContext,
    });

    const historyItems = Array.isArray(body.history) ? body.history.slice(-16) : [];
    const contents: Content[] = [];

    for (const item of historyItems) {
      if (!item || typeof item.content !== 'string' || !item.content.trim()) continue;
      contents.push({
        role: item.role === 'advisor' ? 'model' : 'user',
        parts: [{ text: item.content.slice(0, 24000) }],
      });
    }

    const currentParts: Part[] = [];
    for (const att of attachments) {
      if (!att || typeof att.data !== 'string' || !sanitizeMimeType(att.mimeType)) continue;
      // Guard base64 payload size (~10MB decoded max)
      if (att.data.length > 14_000_000) continue;
      currentParts.push({
        inlineData: {
          mimeType: att.mimeType,
          data: att.data,
        },
      });
    }

    if (userMessage) {
      currentParts.push({ text: userMessage.slice(0, 24000) });
    } else {
      currentParts.push({
        text: 'Please analyze the attached technical image or document according to Section 11 (Image & Document Analysis).',
      });
    }

    contents.push({
      role: 'user',
      parts: currentParts,
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const abortFlag = { aborted: false };
    req.on('close', () => {
      abortFlag.aborted = true;
    });

    try {
      const thinkingLevel =
        mode === 'assistant' ? ThinkingLevel.LOW : ThinkingLevel.HIGH;

      const stream = await withGeminiRetry(
        () =>
          ai.models.generateContentStream({
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction,
              thinkingConfig: {
                thinkingLevel,
              },
            },
          }),
        abortFlag
      );

      sendEvent({ type: 'meta', accessTier: caller.accessTier, mode });

      for await (const chunk of stream) {
        if (chunk.text) {
          sendEvent({ type: 'chunk', text: chunk.text });
        }
      }

      sendEvent({ type: 'done', accessTier: caller.accessTier });
      res.end();
    } catch (err: unknown) {
      const parsed = parseGeminiError(err);
      console.error('Advisory stream error:', err);
      if (!res.writableEnded) {
        sendEvent({ type: 'error', error: parsed.message, statusCode: parsed.statusCode });
        res.end();
      }
    }
  });

  // Compose structured report JSON from conversation & calculation context
  app.post('/api/reports/compose', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured in the server environment.' });
      return;
    }

    const body = (req.body || {}) as {
      reportType?: string;
      industry?: string;
      clientName?: string;
      language?: LanguagePreference;
      transcript?: string;
      calculationContext?: string;
    };

    const transcript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    if (!transcript) {
      res.status(400).json({ error: 'A consultation transcript is required to compose a report.' });
      return;
    }

    const reportType =
      typeof body.reportType === 'string' && body.reportType.trim()
        ? body.reportType.trim().slice(0, 80)
        : 'Technical Advisory Report';
    const industry =
      typeof body.industry === 'string' && body.industry.trim()
        ? body.industry.trim().slice(0, 80)
        : 'General Manufacturing';
    const clientName =
      typeof body.clientName === 'string' && body.clientName.trim()
        ? body.clientName.trim().slice(0, 120)
        : 'Industrial Facility Client';
    const language: LanguagePreference = VALID_LANGUAGES.includes(body.language as LanguagePreference)
      ? (body.language as LanguagePreference)
      : 'auto';

    const prompt = buildReportComposerPrompt({
      reportType,
      industry,
      clientName,
      language,
      conversationTranscript: transcript.slice(0, 40000),
      calculationContext:
        typeof body.calculationContext === 'string' ? body.calculationContext.slice(0, 6000) : null,
    });

    try {
      const response = await withGeminiRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: buildValnusaSystemInstruction({
              accessTier: caller.accessTier,
              mode: 'integrated',
              industry,
              language,
              outputFormat: 'standard',
              userEmail: caller.email,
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
      const parsed = JSON.parse(rawJson);
      res.json({ ok: true, report: parsed });
    } catch (err: unknown) {
      const parsed = parseGeminiError(err);
      console.error('Report compose error:', err);
      res.status(parsed.statusCode).json({ error: parsed.message });
    }
  });

  // Render branded VALNUSA PDF via pdfkit
  app.post('/api/reports/render-pdf', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      reportNumber?: string;
      title?: string;
      reportType?: string;
      industry?: string;
      clientName?: string;
      issueDate?: string;
      version?: string;
      documentStatus?: string;
      executiveSummary?: string;
      missingInformation?: string[];
      sections?: { heading: string; body: string }[];
      disclaimer?: string;
    };

    if (!body.title || !body.executiveSummary || !Array.isArray(body.sections)) {
      res.status(400).json({ error: 'Report title, executive summary, and sections are required to render PDF.' });
      return;
    }

    try {
      const reportNumber = (body.reportNumber || `VNS-RPT-${Date.now()}`).slice(0, 64);
      const { pdfBuffer, pageCount } = await renderValnusaPdfBuffer({
        reportNumber,
        title: String(body.title).slice(0, 180),
        reportType: String(body.reportType || 'Technical Advisory Report').slice(0, 80),
        industry: String(body.industry || 'General Manufacturing').slice(0, 80),
        clientName: String(body.clientName || 'Industrial Facility Client').slice(0, 120),
        issueDate: String(body.issueDate || new Date().toISOString().slice(0, 10)).slice(0, 32),
        version: String(body.version || '1.0').slice(0, 24),
        documentStatus: String(body.documentStatus || 'Preliminary Advisory Draft').slice(0, 80),
        executiveSummary: String(body.executiveSummary).slice(0, 8000),
        missingInformation: Array.isArray(body.missingInformation)
          ? body.missingInformation.map((s) => String(s).slice(0, 400)).slice(0, 20)
          : [],
        sections: body.sections
          .filter((s) => s && typeof s.heading === 'string' && typeof s.body === 'string')
          .map((s) => ({
            heading: s.heading.slice(0, 180),
            body: s.body.slice(0, 12000),
          }))
          .slice(0, 20),
        disclaimer: String(body.disclaimer || '').slice(0, 3000),
      });

      const safeFile = `${reportNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
      res.json({
        ok: true,
        fileName: safeFile,
        pageCount,
        sizeBytes: pdfBuffer.length,
        pdfBase64: pdfBuffer.toString('base64'),
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'PDF rendering failed.';
      console.error('PDF render error:', err);
      res.status(500).json({ error: message });
    }
  });

  const resolveSmtpConfig = () => {
    const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
    const rawPort = Number(process.env.SMTP_PORT || 587);
    const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 587;
    const user = process.env.SMTP_USER?.trim() || 'valnusa.solutions@gmail.com';
    const from = process.env.SMTP_FROM?.trim() || 'Valnusa Solutions <valnusa.solutions@gmail.com>';
    let pass = (process.env.SMTP_PASS || '').trim();
    if (host.toLowerCase().includes('gmail.com') && /^[a-zA-Z0-9]{4}(?:\s+[a-zA-Z0-9]{4}){3}$/.test(pass)) {
      pass = pass.replace(/\s+/g, '');
    }
    return { host, port, user, pass, from };
  };

  app.get('/api/reports/email-status', (_req: Request, res: Response) => {
    const smtp = resolveSmtpConfig();
    res.json({
      configured: Boolean(smtp.host && smtp.user && smtp.pass),
      host: smtp.host,
      port: smtp.port,
      user: smtp.user,
      from: smtp.from,
      passConfigured: Boolean(smtp.pass),
    });
  });

  // Email delivery endpoint (never claims delivery without SMTP confirmation)
  app.post('/api/reports/email', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      recipientEmail?: string;
      reportNumber?: string;
      title?: string;
      fileName?: string;
      pdfBase64?: string;
      executiveSummary?: string;
    };

    const recipient = typeof body.recipientEmail === 'string' ? body.recipientEmail.trim() : '';
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      res.status(400).json({ delivered: false, status: 'invalid_recipient', error: 'Please provide a valid recipient email address.' });
      return;
    }

    if (!body.pdfBase64 || !body.fileName) {
      res.status(400).json({ delivered: false, status: 'missing_pdf', error: 'Please render the PDF report before requesting email delivery.' });
      return;
    }

    const smtp = resolveSmtpConfig();

    if (!smtp.host || !smtp.user || !smtp.pass) {
      res.json({
        delivered: false,
        status: 'smtp_not_configured',
        error: `SMTP password (SMTP_PASS) is not set in server Secrets for ${smtp.user} (${smtp.host}:${smtp.port}). Add your Google App Password as SMTP_PASS in AI Studio Secrets to enable email dispatch, or download the rendered PDF directly.`,
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        requireTLS: smtp.port === 587,
        auth: {
          user: smtp.user,
          pass: smtp.pass,
        },
      });

      const info = await transporter.sendMail({
        from: smtp.from,
        to: recipient,
        subject: `[${body.reportNumber || 'VALNUSA'}] ${body.title || 'Engineering & Business Advisory Report'}`,
        text: `Dear Recipient,\n\nAttached is the VALNUSA preliminary engineering & business advisory report (${body.reportNumber || 'VALNUSA'}), prepared with PALAPA (Mr. Palapa · https://mr-palapa.ai.studio).\n\nExecutive Summary:\n${(body.executiveSummary || '').slice(0, 1500)}\n\nNote: This AI-generated preliminary assessment is advisory and must be verified by qualified engineers prior to execution.\n\nVALNUSA — Industrial Technology & Engineering Solutions\nPowered by Excellence`,
        attachments: [
          {
            filename: String(body.fileName),
            content: Buffer.from(body.pdfBase64, 'base64'),
            contentType: 'application/pdf',
          },
        ],
      });

      res.json({
        delivered: true,
        status: 'sent',
        recipient,
        messageId: info.messageId,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'SMTP delivery failed.';
      console.error('Email delivery error:', err);
      res.status(502).json({
        delivered: false,
        status: 'delivery_failed',
        error: `Email delivery failed: ${message}`,
      });
    }
  });

  // Customer Contact Inquiry endpoint (sends to valnusa.solutions@gmail.com when SMTP_PASS is set)
  app.post('/api/contact/inquiry', async (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      name?: string;
      email?: string;
      company?: string;
      industry?: string;
      topic?: string;
      message?: string;
    };

    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const company = typeof body.company === 'string' ? body.company.trim().slice(0, 140) : 'Not specified';
    const industry = typeof body.industry === 'string' ? body.industry.trim().slice(0, 80) : 'General';
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 120) : 'General Inquiry';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      res.status(400).json({
        sent: false,
        status: 'invalid_input',
        error: 'Please provide your name, a valid email address, and your inquiry message.',
      });
      return;
    }

    const smtp = resolveSmtpConfig();
    if (!smtp.host || !smtp.user || !smtp.pass) {
      res.json({
        sent: false,
        status: 'smtp_not_configured',
        error: `Direct email dispatch is currently awaiting server SMTP_PASS configuration. Please email ${smtp.user} directly or use the AI Consultation Workspace.`,
      });
      return;
    }

    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        requireTLS: smtp.port === 587,
        auth: {
          user: smtp.user,
          pass: smtp.pass,
        },
      });

      const info = await transporter.sendMail({
        from: smtp.from,
        to: smtp.user,
        replyTo: email,
        subject: `[VALNUSA Inquiry] ${topic} — ${company} (${name})`,
        text: [
          `New VALNUSA Website Inquiry`,
          `Name: ${name}`,
          `Email: ${email}`,
          `Company: ${company}`,
          `Industry: ${industry}`,
          `Topic: ${topic}`,
          ``,
          `Message:`,
          message,
        ].join('\n'),
      });

      res.json({
        sent: true,
        status: 'sent',
        messageId: info.messageId,
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Unable to send inquiry.';
      console.error('Contact inquiry email error:', err);
      res.status(502).json({
        sent: false,
        status: 'delivery_failed',
        error: `Unable to send inquiry right now: ${errMsg}`,
      });
    }
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VALNUSA Technical Business Advisor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
