import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  type AccessTier,
  type AdvisoryMessage,
  type AdvisoryMode,
  type AdvisorySession,
  type AssessmentType,
  type EngineeringAssessment,
  type FormalReportRecord,
  type InternalBrief,
  type InternalBriefCategory,
  type LanguagePreference,
} from '../types/vtba';

const VALID_ASSESSMENT_TYPES: AssessmentType[] = [
  'pump_hydraulics',
  'compressor_air',
  'control_valve',
  'psv_relief',
  'heat_exchanger',
  'universal_equipment',
  'roi_tco',
];

function normalizeAssessmentType(raw: unknown): AssessmentType {
  return typeof raw === 'string' && VALID_ASSESSMENT_TYPES.includes(raw as AssessmentType)
    ? (raw as AssessmentType)
    : 'pump_hydraulics';
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Validation synchronization helpers matching firebase-blueprint.json maxLength limits
function clampText(val: string, maxLen: number, fallback = 'Untitled'): string {
  const trimmed = (val || '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function toMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return Date.now();
}

export function makeSafeId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${rand}`.slice(0, 64);
}

// --- User Profile (Split Collection: Public Prefs + Private PII) ---
export async function syncUserProfile(
  user: User,
  defaultIndustry = 'General Manufacturing',
  preferredLanguage: LanguagePreference = 'auto'
): Promise<void> {
  const publicPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/profile`;

  try {
    const publicRef = doc(db, 'users', user.uid);
    const existingPublic = await getDoc(publicRef);
    const safeName = clampText(user.displayName || user.email?.split('@')[0] || 'Engineer', 120);

    if (!existingPublic.exists()) {
      await setDoc(publicRef, {
        uid: user.uid,
        displayName: safeName,
        defaultIndustry: clampText(defaultIndustry, 80),
        preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(publicRef, {
        displayName: safeName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, publicPath);
  }

  if (user.email) {
    try {
      const privateRef = doc(db, 'users', user.uid, 'private', 'profile');
      const existingPriv = await getDoc(privateRef);
      if (!existingPriv.exists()) {
        await setDoc(privateRef, {
          uid: user.uid,
          email: clampText(user.email, 254),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(privateRef, {
          email: clampText(user.email, 254),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }
}

export async function checkFirestoreInternalEligibility(uid: string): Promise<boolean> {
  try {
    const rosterSnap = await getDoc(doc(db, 'internal_roster', uid));
    if (rosterSnap.exists()) return true;
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export interface UserProfilePreferences {
  displayName: string;
  defaultIndustry: string;
  preferredLanguage: LanguagePreference;
}

export async function fetchUserProfile(uid: string): Promise<UserProfilePreferences | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      displayName: String(data.displayName || 'Engineer'),
      defaultIndustry: String(data.defaultIndustry || 'General Manufacturing'),
      preferredLanguage: (data.preferredLanguage as LanguagePreference) || 'auto',
    };
  } catch {
    return null;
  }
}

export async function updateUserProfilePreferences(
  uid: string,
  updates: Partial<UserProfilePreferences>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.displayName === 'string') {
      payload.displayName = clampText(updates.displayName, 120, 'Engineer');
    }
    if (typeof updates.defaultIndustry === 'string') {
      payload.defaultIndustry = clampText(updates.defaultIndustry, 80, 'General Manufacturing');
    }
    if (updates.preferredLanguage) {
      payload.preferredLanguage = updates.preferredLanguage;
    }
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Advisory Sessions & Messages ---
export async function fetchUserSessions(uid: string): Promise<AdvisorySession[]> {
  const path = 'sessions';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const items: AdvisorySession[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        title: String(data.title || 'Advisory Consultation'),
        mode: (data.mode as AdvisoryMode) || 'integrated',
        industry: String(data.industry || 'General Manufacturing'),
        language: (data.language as LanguagePreference) || 'auto',
        accessTier: (data.accessTier as AccessTier) || 'external',
        messageCount: Number(data.messageCount || 0),
        lastMessagePreview: String(data.lastMessagePreview || ''),
        orgId: typeof data.orgId === 'string' && data.orgId ? data.orgId : undefined,
        plantId: typeof data.plantId === 'string' && data.plantId ? data.plantId : undefined,
        assetId: typeof data.assetId === 'string' && data.assetId ? data.assetId : undefined,
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdvisorySession(params: {
  sessionId: string;
  ownerId: string;
  title: string;
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  accessTier: AccessTier;
  lastMessagePreview: string;
  orgId?: string;
  plantId?: string;
  assetId?: string;
}): Promise<void> {
  const path = `sessions/${params.sessionId}`;
  try {
    const payload: Record<string, unknown> = {
      ownerId: params.ownerId,
      title: clampText(params.title, 180, 'Advisory Consultation'),
      mode: params.mode,
      industry: clampText(params.industry, 80, 'General Manufacturing'),
      language: params.language,
      accessTier: params.accessTier,
      messageCount: 0,
      lastMessagePreview: clampText(params.lastMessagePreview, 300, ''),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.orgId) payload.orgId = clampText(params.orgId, 128);
    if (params.plantId) payload.plantId = clampText(params.plantId, 128);
    if (params.assetId) payload.assetId = clampText(params.assetId, 128);
    await setDoc(doc(db, 'sessions', params.sessionId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdvisorySessionMeta(params: {
  sessionId: string;
  title: string;
  mode: AdvisoryMode;
  industry: string;
  language: LanguagePreference;
  messageCount: number;
  lastMessagePreview: string;
}): Promise<void> {
  const path = `sessions/${params.sessionId}`;
  try {
    await updateDoc(doc(db, 'sessions', params.sessionId), {
      title: clampText(params.title, 180, 'Advisory Consultation'),
      mode: params.mode,
      industry: clampText(params.industry, 80, 'General Manufacturing'),
      language: params.language,
      messageCount: Math.max(0, Math.min(5000, Math.floor(params.messageCount))),
      lastMessagePreview: clampText(params.lastMessagePreview, 300, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdvisorySession(sessionId: string, ownerId: string): Promise<void> {
  const msgPath = `sessions/${sessionId}/messages`;
  try {
    const q = query(collection(db, 'sessions', sessionId, 'messages'), where('ownerId', '==', ownerId));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      await deleteDoc(d.ref);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, msgPath);
  }

  const sessPath = `sessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'sessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, sessPath);
  }
}

export async function fetchSessionMessages(
  sessionId: string,
  ownerId: string
): Promise<AdvisoryMessage[]> {
  const path = `sessions/${sessionId}/messages`;
  try {
    const q = query(collection(db, 'sessions', sessionId, 'messages'), where('ownerId', '==', ownerId));
    const snap = await getDocs(q);
    const items: AdvisoryMessage[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        sessionId: String(data.sessionId || sessionId),
        ownerId: String(data.ownerId || ownerId),
        role: data.role === 'advisor' ? 'advisor' : 'user',
        content: String(data.content || ''),
        mode: (data.mode as AdvisoryMode) || 'integrated',
        attachmentName: data.attachmentName ? String(data.attachmentName) : undefined,
        createdAtMs: toMs(data.createdAt),
      };
    });
    return items.sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addSessionMessage(params: {
  sessionId: string;
  messageId: string;
  ownerId: string;
  role: 'user' | 'advisor';
  content: string;
  mode: AdvisoryMode;
  attachmentName?: string;
}): Promise<void> {
  const path = `sessions/${params.sessionId}/messages/${params.messageId}`;
  try {
    const payload: Record<string, unknown> = {
      sessionId: params.sessionId,
      ownerId: params.ownerId,
      role: params.role,
      content: clampText(params.content, 60000, ' '),
      mode: params.mode,
      createdAt: serverTimestamp(),
    };
    if (params.attachmentName) {
      payload.attachmentName = clampText(params.attachmentName, 180);
    }
    await setDoc(doc(db, 'sessions', params.sessionId, 'messages', params.messageId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Saved Engineering & Financial Assessments ---
export async function fetchUserAssessments(uid: string): Promise<EngineeringAssessment[]> {
  const path = 'assessments';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const items: EngineeringAssessment[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        title: String(data.title || 'Engineering Assessment'),
        type: normalizeAssessmentType(data.type),
        industry: String(data.industry || 'General Manufacturing'),
        summaryMetric: String(data.summaryMetric || ''),
        inputs: (data.inputs as Record<string, number | string>) || {},
        outputs: (data.outputs as Record<string, number | string>) || {},
        orgId: typeof data.orgId === 'string' && data.orgId ? data.orgId : undefined,
        plantId: typeof data.plantId === 'string' && data.plantId ? data.plantId : undefined,
        assetId: typeof data.assetId === 'string' && data.assetId ? data.assetId : undefined,
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveEngineeringAssessment(params: {
  assessmentId: string;
  ownerId: string;
  title: string;
  type: AssessmentType;
  industry: string;
  summaryMetric: string;
  inputs: Record<string, number | string>;
  outputs: Record<string, number | string>;
  orgId?: string;
  plantId?: string;
  assetId?: string;
}): Promise<void> {
  const path = `assessments/${params.assessmentId}`;
  try {
    const payload: Record<string, unknown> = {
      ownerId: params.ownerId,
      title: clampText(params.title, 180, 'Engineering Assessment'),
      type: params.type,
      industry: clampText(params.industry, 80, 'General Manufacturing'),
      summaryMetric: clampText(params.summaryMetric, 180, 'Calculated'),
      inputs: params.inputs,
      outputs: params.outputs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.orgId) payload.orgId = clampText(params.orgId, 128);
    if (params.plantId) payload.plantId = clampText(params.plantId, 128);
    if (params.assetId) payload.assetId = clampText(params.assetId, 128);
    await setDoc(doc(db, 'assessments', params.assessmentId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteEngineeringAssessment(assessmentId: string): Promise<void> {
  const path = `assessments/${assessmentId}`;
  try {
    await deleteDoc(doc(db, 'assessments', assessmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Formal Generated Reports ---
export async function fetchUserReports(uid: string): Promise<FormalReportRecord[]> {
  const path = 'reports';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const items: FormalReportRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        reportNumber: String(data.reportNumber || ''),
        title: String(data.title || 'Advisory Report'),
        reportType: String(data.reportType || 'Technical Advisory Report'),
        industry: String(data.industry || 'General Manufacturing'),
        clientName: String(data.clientName || 'Industrial Client'),
        version: String(data.version || '1.0'),
        documentStatus: String(data.documentStatus || 'Preliminary Advisory Draft'),
        executiveSummary: String(data.executiveSummary || ''),
        deliveryStatus:
          data.deliveryStatus === 'emailed'
            ? 'emailed'
            : data.deliveryStatus === 'pdf_ready'
            ? 'pdf_ready'
            : 'draft',
        orgId: typeof data.orgId === 'string' && data.orgId ? data.orgId : undefined,
        plantId: typeof data.plantId === 'string' && data.plantId ? data.plantId : undefined,
        assetId: typeof data.assetId === 'string' && data.assetId ? data.assetId : undefined,
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFormalReportRecord(params: {
  reportId: string;
  ownerId: string;
  reportNumber: string;
  title: string;
  reportType: string;
  industry: string;
  clientName: string;
  version: string;
  documentStatus: string;
  executiveSummary: string;
  deliveryStatus: 'pdf_ready' | 'emailed' | 'draft';
  orgId?: string;
  plantId?: string;
  assetId?: string;
}): Promise<void> {
  const path = `reports/${params.reportId}`;
  try {
    const payload: Record<string, unknown> = {
      ownerId: params.ownerId,
      reportNumber: clampText(params.reportNumber, 64, 'VNS-RPT'),
      title: clampText(params.title, 180, 'Advisory Report'),
      reportType: clampText(params.reportType, 80, 'Technical Advisory Report'),
      industry: clampText(params.industry, 80, 'General Manufacturing'),
      clientName: clampText(params.clientName, 120, 'Industrial Facility Client'),
      version: clampText(params.version, 24, '1.0'),
      documentStatus: clampText(params.documentStatus, 80, 'Preliminary Advisory Draft'),
      executiveSummary: clampText(params.executiveSummary, 6000, 'Summary'),
      deliveryStatus: params.deliveryStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (params.orgId) payload.orgId = clampText(params.orgId, 128);
    if (params.plantId) payload.plantId = clampText(params.plantId, 128);
    if (params.assetId) payload.assetId = clampText(params.assetId, 128);
    await setDoc(doc(db, 'reports', params.reportId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateReportDeliveryStatus(
  reportId: string,
  deliveryStatus: 'pdf_ready' | 'emailed' | 'draft'
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      deliveryStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFormalReport(reportId: string): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await deleteDoc(doc(db, 'reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Internal VALNUSA Briefs & Roster (Strictly Backend/Rule Verified) ---
export async function fetchInternalBriefs(): Promise<InternalBrief[]> {
  const path = 'internal_briefs';
  try {
    const snap = await getDocs(collection(db, path));
    const items: InternalBrief[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: String(data.authorId || ''),
        title: String(data.title || 'Internal Brief'),
        category: (data.category as InternalBriefCategory) || 'market_intelligence',
        targetIndustry: String(data.targetIndustry || 'General Manufacturing'),
        content: String(data.content || ''),
        createdAtMs: toMs(data.createdAt),
        updatedAtMs: toMs(data.updatedAt),
      };
    });
    return items.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createInternalBrief(params: {
  briefId: string;
  authorId: string;
  title: string;
  category: InternalBriefCategory;
  targetIndustry: string;
  content: string;
}): Promise<void> {
  const path = `internal_briefs/${params.briefId}`;
  try {
    await setDoc(doc(db, 'internal_briefs', params.briefId), {
      authorId: params.authorId,
      title: clampText(params.title, 180, 'Internal Brief'),
      category: params.category,
      targetIndustry: clampText(params.targetIndustry, 80, 'General Manufacturing'),
      content: clampText(params.content, 60000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteInternalBrief(briefId: string): Promise<void> {
  const path = `internal_briefs/${briefId}`;
  try {
    await deleteDoc(doc(db, 'internal_briefs', briefId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchInternalRoster(): Promise<{ uid: string; label: string; grantedBy: string }[]> {
  const path = 'internal_roster';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => ({
      uid: d.id,
      label: String(d.data().label || ''),
      grantedBy: String(d.data().grantedBy || ''),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addInternalRosterMember(params: {
  targetUid: string;
  label: string;
  grantedByUid: string;
}): Promise<void> {
  const path = `internal_roster/${params.targetUid}`;
  try {
    await setDoc(doc(db, 'internal_roster', params.targetUid), {
      uid: clampText(params.targetUid, 128),
      label: clampText(params.label, 120),
      grantedBy: params.grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeInternalRosterMember(targetUid: string): Promise<void> {
  const path = `internal_roster/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'internal_roster', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
