import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import nodemailer from 'nodemailer';
import {
  buildAuthorizedPalapaEnterpriseEnvelope,
  createEnterpriseAsset,
  createEnterpriseOrganization,
  createEnterprisePlant,
  createManualOperationalRecord,
  getAuthorizedAssetDetail,
  getOrganizationOverview,
  isSafeFirestoreId,
  listOrganizationAuditLogs,
  listUserOrganizations,
  requireOrgMembership,
  seedDemoWorkspace,
} from './server/enterpriseContext.ts';
import { fsGetDoc, fsRunQuery } from './server/firestoreRest.ts';
import {
  checkPalapaHealthAsync,
  composePalapaReport,
  parseUpstreamAiError,
  sendPalapaChat,
  streamPalapaAdvisory,
  type PalapaContextType,
} from './server/palapaClient.ts';
import { renderValnusaPdfBuffer } from './server/reportPdf.ts';
import {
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
  idToken: string | null;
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
      idToken: null,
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
      idToken: null,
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
      idToken: token,
    };
  } catch {
    return {
      authenticated: false,
      uid: null,
      email: null,
      emailVerified: false,
      accessTier: 'external',
      isAdmin: false,
      idToken: null,
    };
  }
}

function requireVerifiedAuth(
  caller: VerifiedCaller,
  res: Response
): caller is VerifiedCaller & { authenticated: true; uid: string; idToken: string } {
  if (!caller.authenticated || !caller.uid || !caller.idToken) {
    res.status(401).json({ error: 'Authentication required. Please sign in with Google.' });
    return false;
  }
  if (!caller.emailVerified) {
    res.status(403).json({ error: 'Verified email is required to access enterprise resources.' });
    return false;
  }
  return true;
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
  organizationId?: string | null;
  plantId?: string | null;
  assetId?: string | null;
}

const VALID_MODES: AdvisoryMode[] = ['assistant', 'advisor', 'business', 'integrated'];
const VALID_LANGUAGES: LanguagePreference[] = ['auto', 'id', 'en'];
const VALID_FORMATS: OutputFormat[] = ['standard', 'whatsapp'];
const ALLOWED_MIME_PREFIXES = ['image/', 'application/pdf', 'text/'];

function sanitizeMimeType(mimeType: string): boolean {
  if (!mimeType || typeof mimeType !== 'string') return false;
  return ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  // Verify caller authorization tier via Firebase ID token (never return raw token)
  app.get('/api/auth/verify-tier', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    res.json({
      authenticated: caller.authenticated,
      uid: caller.uid,
      email: caller.email,
      emailVerified: caller.emailVerified,
      accessTier: caller.accessTier,
      isAdmin: caller.isAdmin,
    });
  });

  // PALAPA Intelligence API health / engine status
  app.get('/api/palapa/health', async (_req: Request, res: Response) => {
    const status = await checkPalapaHealthAsync();
    res.json(status);
  });

  // --- ENTERPRISE CONTEXT API (Tenant-isolated, server-verified RBAC) ---

  app.get('/api/enterprise/organizations', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const data = await listUserOrganizations(caller.idToken, {
        uid: caller.uid,
        email: caller.email,
        emailVerified: caller.emailVerified,
      });
      res.json(data);
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to load organizations.' });
    }
  });

  app.post('/api/enterprise/organizations', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    const body = (req.body || {}) as {
      name?: string;
      code?: string;
      industry?: string;
      country?: string;
      aiExternalTransferAllowed?: boolean;
    };
    if (!body.name || !body.name.trim()) {
      res.status(400).json({ error: 'Organization name is required.' });
      return;
    }
    try {
      const organization = await createEnterpriseOrganization(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        {
          name: body.name,
          code: body.code || 'ORG-01',
          industry: body.industry || 'General Manufacturing',
          country: body.country || 'Indonesia',
          aiExternalTransferAllowed: body.aiExternalTransferAllowed,
        }
      );
      res.status(201).json({ organization });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to create organization.' });
    }
  });

  app.post('/api/enterprise/demo/seed', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const result = await seedDemoWorkspace(caller.idToken, {
        uid: caller.uid,
        email: caller.email,
        emailVerified: caller.emailVerified,
      });
      res.json({ ok: true, ...result });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      console.error('Demo seed error:', err);
      res.status(status).json({ error: err instanceof Error ? err.message : 'Failed to initialize demo workspace.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/overview', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const overview = await getOrganizationOverview(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      res.json(overview);
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Failed to load organization overview.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/plants', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      await requireOrgMembership(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      const rows = await fsRunQuery(
        caller.idToken,
        'plants',
        [
          { field: 'orgId', op: 'EQUAL', value: req.params.orgId },
          { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
        ],
        50
      );
      res.json({ plants: rows.map((r) => ({ id: r.id, ...r.data })) });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch plants.' });
    }
  });

  app.post('/api/enterprise/orgs/:orgId/plants', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    const body = (req.body || {}) as {
      code?: string;
      name?: string;
      location?: string;
      sector?: string;
      operatingStatus?: 'operational' | 'turnaround' | 'commissioning' | 'standby';
      description?: string;
    };
    if (!body.name || !body.name.trim()) {
      res.status(400).json({ error: 'Plant name is required.' });
      return;
    }
    try {
      const plant = await createEnterprisePlant(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId,
        {
          code: body.code || 'PLT-01',
          name: body.name,
          location: body.location || 'Indonesia',
          sector: body.sector || 'General Manufacturing',
          operatingStatus: body.operatingStatus,
          description: body.description,
        }
      );
      res.status(201).json({ plant });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to create plant.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/plants/:plantId/assets', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      await requireOrgMembership(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      if (!isSafeFirestoreId(req.params.plantId)) {
        res.status(400).json({ error: 'Invalid plant identifier.' });
        return;
      }
      const plantDoc = await fsGetDoc(caller.idToken, `plants/${req.params.plantId}`);
      if (!plantDoc || plantDoc.data.orgId !== req.params.orgId) {
        res.status(404).json({ error: 'Plant not found in authorized organization.' });
        return;
      }
      const rows = await fsRunQuery(
        caller.idToken,
        'assets',
        [
          { field: 'orgId', op: 'EQUAL', value: req.params.orgId },
          { field: 'plantId', op: 'EQUAL', value: req.params.plantId },
          { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
        ],
        100
      );
      res.json({ assets: rows.map((r) => ({ id: r.id, ...r.data })) });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch assets.' });
    }
  });

  app.post('/api/enterprise/orgs/:orgId/assets', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    const body = (req.body || {}) as {
      plantId?: string;
      assetTag?: string;
      name?: string;
      category?: string;
      equipmentType?: string;
      manufacturerModel?: string;
      criticality?: 'critical' | 'essential' | 'standard';
      conditionStatus?: 'normal' | 'attention' | 'warning' | 'offline';
      serviceMedium?: string;
      notes?: string;
      designSpecs?: Record<string, string | number>;
    };
    if (!body.plantId || !body.assetTag?.trim() || !body.name?.trim()) {
      res.status(400).json({ error: 'plantId, assetTag, and name are required.' });
      return;
    }
    try {
      const asset = await createEnterpriseAsset(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId,
        {
          plantId: body.plantId,
          assetTag: body.assetTag,
          name: body.name,
          category: body.category || 'Rotating Equipment',
          equipmentType: body.equipmentType || 'Industrial Equipment',
          manufacturerModel: body.manufacturerModel || 'Standard Specification',
          criticality: body.criticality || 'essential',
          conditionStatus: body.conditionStatus || 'normal',
          serviceMedium: body.serviceMedium || 'Process Stream',
          notes: body.notes,
          designSpecs: body.designSpecs,
        }
      );
      res.status(201).json({ asset });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to register asset.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/assets/:assetId', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const detail = await getAuthorizedAssetDetail(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId,
        req.params.assetId
      );
      res.json(detail);
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch asset details.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/operational-records', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      await requireOrgMembership(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      const filters: { field: string; op: 'EQUAL' | 'ARRAY_CONTAINS'; value: unknown }[] = [
        { field: 'orgId', op: 'EQUAL', value: req.params.orgId },
        { field: 'memberUids', op: 'ARRAY_CONTAINS', value: caller.uid },
      ];
      if (typeof req.query.assetId === 'string' && isSafeFirestoreId(req.query.assetId)) {
        filters.push({ field: 'assetId', op: 'EQUAL', value: req.query.assetId });
      } else if (typeof req.query.plantId === 'string' && isSafeFirestoreId(req.query.plantId)) {
        filters.push({ field: 'plantId', op: 'EQUAL', value: req.query.plantId });
      }
      const rows = await fsRunQuery(caller.idToken, 'operational_records', filters, 100);
      res.json({
        operationalRecords: rows
          .map((r) => ({ id: r.id, ...r.data }))
          .sort((a, b) => Number((b as { createdAt?: number }).createdAt || 0) - Number((a as { createdAt?: number }).createdAt || 0)),
      });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch operational records.' });
    }
  });

  app.post('/api/enterprise/orgs/:orgId/operational-records', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    const body = (req.body || {}) as {
      plantId?: string;
      assetId?: string;
      recordType?: 'inspection_log' | 'operating_reading' | 'maintenance_event' | 'process_note';
      observedAt?: string;
      summary?: string;
      severity?: 'normal' | 'attention' | 'warning';
      metrics?: Record<string, string | number>;
    };
    if (!body.plantId || !body.assetId || !body.summary?.trim()) {
      res.status(400).json({ error: 'plantId, assetId, and summary are required.' });
      return;
    }
    try {
      const record = await createManualOperationalRecord(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId,
        {
          plantId: body.plantId,
          assetId: body.assetId,
          recordType: body.recordType || 'inspection_log',
          observedAt: body.observedAt,
          summary: body.summary,
          severity: body.severity || 'normal',
          metrics: body.metrics,
        }
      );
      res.status(201).json({ record });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to record operational log.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/documents', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const overview = await getOrganizationOverview(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      let docs = overview.documents;
      if (typeof req.query.assetId === 'string' && isSafeFirestoreId(req.query.assetId)) {
        docs = docs.filter((d) => !d.assetId || d.assetId === req.query.assetId);
      } else if (typeof req.query.plantId === 'string' && isSafeFirestoreId(req.query.plantId)) {
        docs = docs.filter((d) => !d.plantId || d.plantId === req.query.plantId);
      }
      res.json({
        documents: docs,
        blockedRestrictedDocCount: overview.blockedRestrictedDocCount,
      });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch documents.' });
    }
  });

  app.get('/api/enterprise/orgs/:orgId/audit-logs', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;
    try {
      const auditLogs = await listOrganizationAuditLogs(
        caller.idToken,
        { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
        req.params.orgId
      );
      res.json({ auditLogs });
    } catch (err: unknown) {
      const status = (err as { statusCode?: number })?.statusCode || 500;
      res.status(status).json({ error: err instanceof Error ? err.message : 'Unable to fetch audit logs.' });
    }
  });

  // Streaming PALAPA (Mr. Palapa) Advisory endpoint
  app.post('/api/advise/stream', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    const body = (req.body || {}) as AdviseRequestBody;

    const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const attachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 3) : [];

    if (!userMessage && attachments.length === 0) {
      res.status(400).json({ error: 'Please provide an engineering or business question, or attach a document/image.' });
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

    // Resolve server-authorized Enterprise Context if organizationId is supplied
    const requestedOrgId =
      typeof body.organizationId === 'string' && body.organizationId.trim() ? body.organizationId.trim() : null;
    const requestedPlantId =
      typeof body.plantId === 'string' && body.plantId.trim() ? body.plantId.trim() : null;
    const requestedAssetId =
      typeof body.assetId === 'string' && body.assetId.trim() ? body.assetId.trim() : null;

    let enterpriseContextText: string | null = null;
    if (requestedOrgId || requestedPlantId || requestedAssetId) {
      if (!requireVerifiedAuth(caller, res)) return;
      if (!requestedOrgId) {
        res.status(400).json({ error: 'organizationId is required when querying plant or asset context.' });
        return;
      }
      try {
        const envelope = await buildAuthorizedPalapaEnterpriseEnvelope(
          caller.idToken,
          { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
          {
            orgId: requestedOrgId,
            plantId: requestedPlantId,
            assetId: requestedAssetId,
          }
        );
        if (!envelope.allowed) {
          res.status(403).json({
            error:
              envelope.policyReason ||
              'Organization AI Data Policy prohibits sending tenant context to external AI.',
          });
          return;
        }
        enterpriseContextText = envelope.contextText;
      } catch (err: unknown) {
        const status = (err as { statusCode?: number })?.statusCode || 403;
        res.status(status).json({ error: err instanceof Error ? err.message : 'Enterprise authorization denied.' });
        return;
      }
    }

    const sanitizedAttachments = attachments
      .filter(
        (att) =>
          att &&
          typeof att.data === 'string' &&
          sanitizeMimeType(att.mimeType) &&
          att.data.length <= 14_000_000
      )
      .map((att) => ({
        name: String(att.name || 'attachment').slice(0, 120),
        mimeType: att.mimeType,
        data: att.data,
      }));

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
      await streamPalapaAdvisory(
        {
          callerUid: caller.uid,
          userEmail: caller.email,
          accessTier: caller.accessTier,
          mode,
          industry,
          language,
          outputFormat,
          userMessage,
          history: Array.isArray(body.history) ? body.history : [],
          attachments: sanitizedAttachments,
          calculationContext,
          enterpriseContext: enterpriseContextText,
          organizationId: requestedOrgId,
          plantId: requestedPlantId,
          assetId: requestedAssetId,
        },
        abortFlag,
        sendEvent
      );
      res.end();
    } catch (err: unknown) {
      const parsed = parseUpstreamAiError(err);
      console.error('Advisory stream error:', err);
      if (!res.writableEnded) {
        sendEvent({ type: 'error', error: parsed.message, statusCode: parsed.statusCode });
        res.end();
      }
    }
  });

  const VALID_PALAPA_CONTEXT_TYPES: PalapaContextType[] = [
    'general',
    'troubleshooting',
    'maintenance',
    'asset_health',
    'reliability',
    'process_engineering',
    'calculation',
    'document_qa',
    'safety_review',
  ];

  // Floating Mr. Palapa Assistant API proxy (aligned with abdulisme86/Mr.-Palapa contract)
  app.post('/api/palapa/chat', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    const body = (req.body || {}) as {
      message?: unknown;
      context_type?: unknown;
      organization_id?: unknown;
      plant_id?: unknown;
      asset_id?: unknown;
      conversation_id?: unknown;
      authorized_context?: unknown;
      page_context?: unknown;
      language?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 8000) {
      res.status(400).json({
        error: 'Message must be a non-empty string up to 8,000 characters.',
      });
      return;
    }

    const rawConvId =
      typeof body.conversation_id === 'string' ? body.conversation_id.trim() : '';
    if (rawConvId && !/^[a-zA-Z0-9_-]{4,128}$/.test(rawConvId)) {
      res.status(400).json({
        error: 'Invalid conversation_id format.',
      });
      return;
    }

    const requestedOrgId =
      typeof body.organization_id === 'string' ? body.organization_id.trim() : 'standalone';
    const requestedPlantId =
      typeof body.plant_id === 'string' && body.plant_id.trim() ? body.plant_id.trim() : null;
    const requestedAssetId =
      typeof body.asset_id === 'string' && body.asset_id.trim() ? body.asset_id.trim() : null;

    // Never trust client-supplied authorized_context
    if (body.authorized_context !== undefined && body.authorized_context !== null) {
      res.status(caller.authenticated ? 403 : 401).json({
        error: 'Client-supplied authorized_context is not permitted; enterprise context is resolved server-side.',
      });
      return;
    }

    const wantsEnterpriseScope =
      (requestedOrgId && requestedOrgId !== 'standalone') ||
      Boolean(requestedPlantId) ||
      Boolean(requestedAssetId);

    if (wantsEnterpriseScope && !requireVerifiedAuth(caller, res)) {
      return;
    }

    let enterpriseContextText: string | null = null;
    let authorizedEnvelope: Record<string, unknown> | null = null;

    if (wantsEnterpriseScope && caller.authenticated && caller.uid && caller.idToken) {
      if (!requestedOrgId || requestedOrgId === 'standalone') {
        res.status(400).json({ error: 'organization_id is required when requesting plant or asset context.' });
        return;
      }
      try {
        const envelope = await buildAuthorizedPalapaEnterpriseEnvelope(
          caller.idToken,
          { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
          {
            orgId: requestedOrgId,
            plantId: requestedPlantId,
            assetId: requestedAssetId,
          }
        );
        if (!envelope.allowed) {
          res.status(403).json({
            error:
              envelope.policyReason ||
              'Organization AI Data Policy prohibits sending tenant context to external AI.',
          });
          return;
        }
        enterpriseContextText = envelope.contextText;
        authorizedEnvelope = {
          organization_name: envelope.organizationName,
          plant_name: envelope.plantName || null,
          asset_tag: envelope.assetTag || null,
          role: envelope.role,
          included_doc_count: envelope.includedDocCount,
          blocked_confidential_count: envelope.blockedConfidentialCount,
          context_summary: envelope.contextText,
        };
      } catch (err: unknown) {
        const status = (err as { statusCode?: number })?.statusCode || 403;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Unable to authorize enterprise context.',
        });
        return;
      }
    }

    const contextType: PalapaContextType = VALID_PALAPA_CONTEXT_TYPES.includes(
      body.context_type as PalapaContextType
    )
      ? (body.context_type as PalapaContextType)
      : 'general';

    const pageContext =
      typeof body.page_context === 'string' ? body.page_context.trim().slice(0, 120) : null;
    const lang: 'en' | 'id' | 'auto' =
      body.language === 'en' || body.language === 'id' ? body.language : 'auto';

    try {
      const result = await sendPalapaChat(
        {
          message,
          user_id: caller.authenticated && caller.uid ? caller.uid : 'usr-valnusa-visitor',
          organization_id: wantsEnterpriseScope ? requestedOrgId : 'standalone',
          user_role: wantsEnterpriseScope
            ? caller.accessTier
            : caller.authenticated
            ? 'Authenticated Visitor'
            : 'Corporate Visitor',
          context_type: contextType,
          plant_id: wantsEnterpriseScope ? requestedPlantId : null,
          asset_id: wantsEnterpriseScope ? requestedAssetId : null,
          conversation_id: rawConvId || undefined,
          authorized_context: authorizedEnvelope,
          page_context: pageContext,
          language: lang,
        },
        enterpriseContextText
      );
      res.json(result);
    } catch (err: unknown) {
      const explicitCode = (err as { statusCode?: number })?.statusCode;
      const parsed = parseUpstreamAiError(err);
      const statusCode = explicitCode && explicitCode >= 400 ? explicitCode : parsed.statusCode;
      res.status(statusCode).json({
        error: err instanceof Error && explicitCode ? err.message : parsed.message,
      });
    }
  });

  // Compose structured report JSON from conversation & calculation/enterprise context
  app.post('/api/reports/compose', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    const body = (req.body || {}) as {
      reportType?: string;
      industry?: string;
      clientName?: string;
      language?: LanguagePreference;
      transcript?: string;
      calculationContext?: string;
      organizationId?: string | null;
      plantId?: string | null;
      assetId?: string | null;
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

    let enterpriseContextText: string | null = null;
    if (body.organizationId && caller.authenticated && caller.uid && caller.idToken) {
      try {
        const envelope = await buildAuthorizedPalapaEnterpriseEnvelope(
          caller.idToken,
          { uid: caller.uid, email: caller.email, emailVerified: caller.emailVerified },
          { orgId: body.organizationId, plantId: body.plantId, assetId: body.assetId }
        );
        if (envelope.allowed) {
          enterpriseContextText = envelope.contextText;
        }
      } catch {
        // Ignore invalid optional enterprise scope on report composer
      }
    }

    try {
      const parsed = await composePalapaReport({
        accessTier: caller.accessTier,
        userEmail: caller.email,
        reportType,
        industry,
        clientName,
        language,
        transcript,
        calculationContext:
          typeof body.calculationContext === 'string' ? body.calculationContext.slice(0, 6000) : null,
        enterpriseContext: enterpriseContextText,
      });
      res.json({ ok: true, report: parsed });
    } catch (err: unknown) {
      const parsed = parseUpstreamAiError(err);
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

  // Email delivery endpoint (strictly requires verified authenticated caller)
  app.post('/api/reports/email', async (req: Request, res: Response) => {
    const caller = await resolveVerifiedCaller(req);
    if (!requireVerifiedAuth(caller, res)) return;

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
        text: `Dear Recipient,\n\nAttached is the VALNUSA preliminary engineering & business advisory report (${body.reportNumber || 'VALNUSA'}), prepared with PALAPA (Mr. Palapa · https://mr-palapa.ai.studio).\n\nExecutive Summary:\n${(body.executiveSummary || '').slice(0, 1500)}\n\nNote: This AI-generated preliminary assessment is advisory and must be verified by qualified engineers prior to execution.\n\nVALNUSA — Industrial Maintenance & Reliability Solutions\nPowered by Excellence.`,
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

  // Corporate SEO & AI Discovery Endpoints
  app.get('/robots.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Sitemap: https://valnusa.ai.studio/sitemap.xml',
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const routes = [
      '/',
      '/about',
      '/solutions',
      '/industries',
      '/products',
      '/technologies',
      '/insights',
      '/contact',
    ];
    const urls = routes
      .map(
        (route) =>
          `  <url><loc>https://valnusa.ai.studio${route}</loc><changefreq>weekly</changefreq></url>`
      )
      .join('\n');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
    );
  });

  app.get('/llms.txt', (_req: Request, res: Response) => {
    res.type('text/plain').send(
      [
        '# VALNUSA',
        '> Industrial Maintenance & Reliability Solutions — Powered by Excellence.',
        '',
        '## Company Overview',
        'VALNUSA (Values of Nusantara) focuses on improving equipment reliability, maintenance performance, asset integrity, IIoT condition monitoring, and cross-discipline engineering execution across strategic industrial sectors.',
        '',
        '## Ecosystem Separation',
        '- Corporate Website: https://valnusa.ai.studio (with Mr. Palapa floating AI assistant)',
        '- Standalone Industrial Intelligence Platform: https://mr-palapa.ai.studio (PALAPA)',
        '',
        '## Key Sections',
        '- Solutions (/solutions): Engineering, Maintenance & Reliability, Industrial Technology, IIoT, Automation, Business Advisory',
        '- Products & Technologies (/products): Individual industrial equipment, 4 technology domains, and integrated engineering & skid packages',
        '- Industries (/industries): Oil & Gas, Mining, Power Generation, Cement, Chemical, Palm Oil, Water & Wastewater, General Manufacturing',
        '- Contact (/contact): valnusa.solutions@gmail.com',
      ].join('\n')
    );
  });

  const isProduction = process.env.NODE_ENV === 'production';
  const httpServer = createHttpServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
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

  const portFlagIdx = process.argv.indexOf('--port');
  const cliPort = portFlagIdx >= 0 ? Number(process.argv[portFlagIdx + 1]) : NaN;
  const PORT = Number(process.env.PORT) || (Number.isFinite(cliPort) && cliPort > 0 ? cliPort : 3000);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`VALNUSA Technical Business Advisor server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    httpServer.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1500).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
