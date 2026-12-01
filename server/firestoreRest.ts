import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

let cachedProjectId = '';
let cachedDatabaseId = '(default)';

function loadFirebaseIds(): { projectId: string; databaseId: string } {
  if (cachedProjectId) {
    return { projectId: cachedProjectId, databaseId: cachedDatabaseId };
  }
  const configPath = path.resolve(__dirname, '..', 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      cachedProjectId = parsed.projectId;
    }
    if (parsed.firestoreDatabaseId && parsed.firestoreDatabaseId !== 'remixed-firestore-database-id') {
      cachedDatabaseId = parsed.firestoreDatabaseId;
    }
  }
  return { projectId: cachedProjectId, databaseId: cachedDatabaseId };
}

function getBaseDocumentsUrl(): {
  baseUrl: string;
  dbPrefix: string;
} {
  const { projectId, databaseId } = loadFirebaseIds();
  if (!projectId) {
    throw new Error('Firebase projectId is not configured in firebase-applet-config.json.');
  }
  const dbPrefix = `projects/${projectId}/databases/${databaseId}/documents`;
  return {
    baseUrl: `https://firestore.googleapis.com/v1/${dbPrefix}`,
    dbPrefix,
  };
}

export type FirestoreRestValue =
  | { stringValue: string }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values?: FirestoreRestValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreRestValue> } };

export function encodeFirestoreValue(val: unknown): FirestoreRestValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { doubleValue: 0 };
    if (Number.isInteger(val)) return { integerValue: String(val) };
    return { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => encodeFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields: Record<string, FirestoreRestValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = encodeFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function encodeFirestoreFields(obj: Record<string, unknown>): Record<string, FirestoreRestValue> {
  const fields: Record<string, FirestoreRestValue> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = encodeFirestoreValue(v);
    }
  }
  return fields;
}

export function decodeFirestoreValue(v: FirestoreRestValue | undefined): unknown {
  if (!v) return undefined;
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('timestampValue' in v) {
    const ms = Date.parse(v.timestampValue);
    return Number.isFinite(ms) ? ms : v.timestampValue;
  }
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) {
    return (v.arrayValue.values || []).map((item) => decodeFirestoreValue(item));
  }
  if ('mapValue' in v) {
    return decodeFirestoreFields(v.mapValue.fields || {});
  }
  return undefined;
}

export function decodeFirestoreFields(
  fields: Record<string, FirestoreRestValue> | undefined
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!fields) return out;
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodeFirestoreValue(v);
  }
  return out;
}

export interface FirestoreDocResult {
  id: string;
  data: Record<string, unknown>;
}

export async function fsGetDoc(
  idToken: string,
  docPath: string
): Promise<FirestoreDocResult | null> {
  const { baseUrl } = getBaseDocumentsUrl();
  const cleanPath = docPath.replace(/^\/+/, '');
  const resp = await fetch(`${baseUrl}/${cleanPath}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (resp.status === 404) return null;
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore GET ${cleanPath} failed (${resp.status}): ${errText.slice(0, 240)}`);
  }

  const json = (await resp.json()) as {
    name?: string;
    fields?: Record<string, FirestoreRestValue>;
  };
  const id = json.name ? json.name.split('/').pop() || cleanPath : cleanPath;
  return {
    id,
    data: decodeFirestoreFields(json.fields),
  };
}

export interface QueryFilter {
  field: string;
  op: 'EQUAL' | 'ARRAY_CONTAINS';
  value: unknown;
}

export async function fsRunQuery(
  idToken: string,
  collectionId: string,
  filters: QueryFilter[],
  limit = 100
): Promise<FirestoreDocResult[]> {
  const { baseUrl } = getBaseDocumentsUrl();
  const fieldFilters = filters.map((f) => ({
    fieldFilter: {
      field: { fieldPath: f.field },
      op: f.op,
      value: encodeFirestoreValue(f.value),
    },
  }));

  const whereClause =
    fieldFilters.length === 1
      ? fieldFilters[0]
      : fieldFilters.length > 1
      ? {
          compositeFilter: {
            op: 'AND',
            filters: fieldFilters,
          },
        }
      : undefined;

  const resp = await fetch(`${baseUrl}:runQuery`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        ...(whereClause ? { where: whereClause } : {}),
        limit,
      },
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore query ${collectionId} failed (${resp.status}): ${errText.slice(0, 240)}`);
  }

  const rows = (await resp.json()) as Array<{
    document?: {
      name: string;
      fields?: Record<string, FirestoreRestValue>;
    };
  }>;

  const results: FirestoreDocResult[] = [];
  for (const row of rows) {
    if (!row.document) continue;
    const id = row.document.name.split('/').pop() || '';
    results.push({
      id,
      data: decodeFirestoreFields(row.document.fields),
    });
  }
  return results;
}

export interface CommitWriteInput {
  docPath: string;
  fields: Record<string, unknown>;
  serverTimestampFields?: ('createdAt' | 'updatedAt')[];
  requireNotExists?: boolean;
  requireExists?: boolean;
}

export async function fsCommitWrites(
  idToken: string,
  writes: CommitWriteInput[]
): Promise<void> {
  if (writes.length === 0) return;
  const { baseUrl, dbPrefix } = getBaseDocumentsUrl();

  const formattedWrites = writes.map((w) => {
    const cleanPath = w.docPath.replace(/^\/+/, '');
    const currentDocument = w.requireNotExists
      ? { exists: false }
      : w.requireExists
      ? { exists: true }
      : undefined;

    const tsFields = w.serverTimestampFields || ['createdAt', 'updatedAt'];
    return {
      ...(currentDocument ? { currentDocument } : {}),
      update: {
        name: `${dbPrefix}/${cleanPath}`,
        fields: encodeFirestoreFields(w.fields),
      },
      updateTransforms: tsFields.map((fieldPath) => ({
        fieldPath,
        setToServerValue: 'REQUEST_TIME',
      })),
    };
  });

  const resp = await fetch(`${baseUrl}:commit`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ writes: formattedWrites }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Firestore commit failed (${resp.status}): ${errText.slice(0, 320)}`);
  }
}
