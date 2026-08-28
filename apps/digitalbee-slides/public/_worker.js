const SLIDE_IDS = new Set([
  'build-on-reveal',
  'claude-code-intro',
  'creative-learning-machine',
  'digitalbee-ai-ugc',
  'harness-engineering',
  'image-placeholder-demo',
  'llm-fundamentals',
  'material-design-2014',
  'morph-demo',
  'morph-messages',
  'nextjs-ppr-cache',
  'open-slide-anatomy',
  'open-slide-launch',
  'open-slide-on-replit',
  'raycast-api',
  'slide-transitions',
  'slide-transitions-maximal',
  'ssh-explained',
  'steps-in-motion',
  'vercel-ai-sdk',
  'vercel-labs-2026',
]);
const FOLDER_ID = /^f-[a-f0-9]{8}$/;
const COLOR = /^#[0-9a-fA-F]{6}$/;
const MAX_DEPTH = 4;
const MAX_BODY = 16_384;
let keyCache = { expiresAt: 0, keys: new Map() };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'digital-bee-slide.pages.dev') {
      url.hostname = 'slide.digitalbee.ai';
      return Response.redirect(url, 301);
    }
    if (url.pathname === '/api/folders' || url.pathname.startsWith('/api/folders/')) {
      return handleFolders(request, env, url);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleFolders(request, env, url) {
  if (!env.SLIDES_DB) return json({ error: 'Folder database is unavailable' }, 503);
  let identity;
  try {
    identity = await verifyAccess(request, env);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : 'Unauthorized' }, 401);
  }
  if (request.method !== 'GET') {
    if (request.headers.get('origin') !== url.origin)
      return json({ error: 'Cross-origin mutation denied' }, 403);
    const length = Number(request.headers.get('content-length') ?? '0');
    if (Number.isFinite(length) && length > MAX_BODY)
      return json({ error: 'Request too large' }, 413);
  }
  try {
    if (request.method === 'GET' && url.pathname === '/api/folders') {
      return json(await readManifest(env.SLIDES_DB));
    }
    const expected = parseRevision(request.headers.get('if-match'));
    if (expected === null) return json({ error: 'A valid manifest revision is required' }, 428);
    if (request.method === 'POST' && url.pathname === '/api/folders') {
      return json(
        await createFolder(env.SLIDES_DB, await readBody(request), expected, identity.email),
        201,
      );
    }
    if (request.method === 'PUT' && url.pathname === '/api/folders/assign') {
      return json(
        await assignSlide(env.SLIDES_DB, await readBody(request), expected, identity.email),
      );
    }
    if (request.method === 'PUT' && url.pathname === '/api/folders/reorder') {
      return json(
        await reorderFolders(env.SLIDES_DB, await readBody(request), expected, identity.email),
      );
    }
    const id = decodeURIComponent(url.pathname.slice('/api/folders/'.length));
    if (!FOLDER_ID.test(id)) return json({ error: 'Invalid folder id' }, 400);
    if (request.method === 'PATCH') {
      return json(
        await updateFolder(env.SLIDES_DB, id, await readBody(request), expected, identity.email),
      );
    }
    if (request.method === 'DELETE') {
      return json(await deleteFolder(env.SLIDES_DB, id, expected, identity.email));
    }
    return json({ error: 'Method not allowed' }, 405);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    return json({ error: 'Folder operation failed' }, 500);
  }
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readManifest(db) {
  const [folderRows, assignmentRows, revisionRow] = await db.batch([
    db.prepare(
      'SELECT id, name, icon_type, icon_value, parent_id FROM folders ORDER BY parent_id IS NOT NULL, parent_id, sort_order, name',
    ),
    db.prepare('SELECT slide_id, folder_id FROM slide_assignments ORDER BY slide_id'),
    db.prepare("SELECT value FROM library_metadata WHERE key = 'revision'"),
  ]);
  return {
    folders: folderRows.results.map((row) => ({
      id: row.id,
      name: row.name,
      icon: { type: row.icon_type, value: row.icon_value },
      ...(row.parent_id ? { parentId: row.parent_id } : {}),
    })),
    assignments: Object.fromEntries(
      assignmentRows.results.map((row) => [row.slide_id, row.folder_id]),
    ),
    revision: Number(revisionRow.results[0]?.value ?? 1),
    permissions: { canManage: true },
  };
}

async function createFolder(db, raw, expected, email) {
  const current = await assertRevision(db, expected);
  const name = validateName(raw.name);
  const icon = validateIcon(raw.icon);
  const parentId = validateParentId(raw.parentId);
  assertParent(current.folders, parentId);
  assertDepth(current.folders, parentId, 1);
  assertUniqueName(current.folders, name, parentId);
  const id = `f-${crypto.randomUUID().replaceAll('-', '').slice(0, 8)}`;
  const order = current.folders.filter((folder) => (folder.parentId ?? null) === parentId).length;
  await commit(
    db,
    expected,
    db
      .prepare(
        "INSERT INTO folders (id, name, icon_type, icon_value, parent_id, sort_order, created_by, updated_by) SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
      )
      .bind(id, name, icon.type, icon.value, parentId, order, email, email, expected),
    email,
    'folder.create',
    { id, name, parentId },
  );
  return readManifest(db);
}

async function updateFolder(db, id, raw, expected, email) {
  const current = await assertRevision(db, expected);
  const folder = current.folders.find((candidate) => candidate.id === id);
  if (!folder) throw new HttpError(404, 'Folder not found');
  const name = raw.name === undefined ? folder.name : validateName(raw.name);
  const icon = raw.icon === undefined ? folder.icon : validateIcon(raw.icon);
  const parentId =
    raw.parentId === undefined ? (folder.parentId ?? null) : validateParentId(raw.parentId);
  if (parentId === id || descendants(current.folders, id).has(parentId))
    throw new HttpError(400, 'A folder cannot be moved into itself');
  assertParent(current.folders, parentId);
  assertUniqueName(current.folders, name, parentId, id);
  assertDepth(current.folders, parentId, subtreeDepth(current.folders, id));
  const order =
    (folder.parentId ?? null) === parentId
      ? await folderOrder(db, id)
      : current.folders.filter(
          (candidate) => candidate.id !== id && (candidate.parentId ?? null) === parentId,
        ).length;
  await commit(
    db,
    expected,
    db
      .prepare(
        "UPDATE folders SET name = ?, icon_type = ?, icon_value = ?, parent_id = ?, sort_order = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
      )
      .bind(name, icon.type, icon.value, parentId, order, email, id, expected),
    email,
    'folder.update',
    { id, name, parentId },
  );
  return readManifest(db);
}

async function deleteFolder(db, id, expected, email) {
  const current = await assertRevision(db, expected);
  if (!current.folders.some((folder) => folder.id === id))
    throw new HttpError(404, 'Folder not found');
  if (current.folders.some((folder) => folder.parentId === id))
    throw new HttpError(409, 'Folder contains subfolders');
  if (Object.values(current.assignments).includes(id))
    throw new HttpError(409, 'Folder contains slides');
  await commit(
    db,
    expected,
    db
      .prepare(
        "DELETE FROM folders WHERE id = ? AND (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
      )
      .bind(id, expected),
    email,
    'folder.delete',
    { id },
  );
  return readManifest(db);
}

async function assignSlide(db, raw, expected, email) {
  const current = await assertRevision(db, expected);
  if (typeof raw.slideId !== 'string' || !SLIDE_IDS.has(raw.slideId))
    throw new HttpError(400, 'Unknown slide id');
  const folderId = validateParentId(raw.folderId);
  assertParent(current.folders, folderId);
  const statement = folderId
    ? db
        .prepare(
          "INSERT INTO slide_assignments (slide_id, folder_id, updated_by) SELECT ?, ?, ? WHERE (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ? ON CONFLICT(slide_id) DO UPDATE SET folder_id = excluded.folder_id, updated_by = excluded.updated_by, updated_at = CURRENT_TIMESTAMP",
        )
        .bind(raw.slideId, folderId, email, expected)
    : db
        .prepare(
          "DELETE FROM slide_assignments WHERE slide_id = ? AND (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
        )
        .bind(raw.slideId, expected);
  await commit(db, expected, statement, email, 'slide.assign', { slideId: raw.slideId, folderId });
  return readManifest(db);
}

async function reorderFolders(db, raw, expected, email) {
  const current = await assertRevision(db, expected);
  const parentId = validateParentId(raw.parentId);
  assertParent(current.folders, parentId);
  if (
    !Array.isArray(raw.ids) ||
    raw.ids.some((id) => typeof id !== 'string' || !FOLDER_ID.test(id))
  )
    throw new HttpError(400, 'Invalid folder order');
  const siblings = current.folders
    .filter((folder) => (folder.parentId ?? null) === parentId)
    .map((folder) => folder.id);
  if (
    raw.ids.length !== siblings.length ||
    new Set(raw.ids).size !== siblings.length ||
    siblings.some((id) => !raw.ids.includes(id))
  ) {
    throw new HttpError(400, 'Folder order must contain every sibling exactly once');
  }
  const statements = raw.ids.map((id, index) =>
    db
      .prepare(
        "UPDATE folders SET sort_order = ?, updated_by = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
      )
      .bind(index, email, id, expected),
  );
  await commitMany(db, expected, statements, email, 'folder.reorder', { parentId, ids: raw.ids });
  return readManifest(db);
}

async function commit(db, expected, statement, email, action, details) {
  return commitMany(db, expected, [statement], email, action, details);
}

async function commitMany(db, expected, statements, email, action, details) {
  const results = await db.batch([
    ...statements,
    db
      .prepare(
        "UPDATE library_metadata SET value = CAST(value AS INTEGER) + 1 WHERE key = 'revision' AND CAST(value AS INTEGER) = ?",
      )
      .bind(expected),
    db
      .prepare(
        "INSERT INTO folder_audit (actor_email, action, details) SELECT ?, ?, ? WHERE (SELECT CAST(value AS INTEGER) FROM library_metadata WHERE key = 'revision') = ?",
      )
      .bind(email, action, JSON.stringify(details), expected + 1),
  ]);
  if ((results[statements.length].meta?.changes ?? 0) !== 1)
    throw new HttpError(409, 'Folder manifest changed');
}

async function assertRevision(db, expected) {
  const current = await readManifest(db);
  if (current.revision !== expected) throw new HttpError(409, 'Folder manifest changed');
  return current;
}

async function folderOrder(db, id) {
  const row = await db.prepare('SELECT sort_order FROM folders WHERE id = ?').bind(id).first();
  return Number(row?.sort_order ?? 0);
}

function validateName(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'Invalid folder name');
  const name = value.trim();
  if (name.length < 1 || name.length > 40) throw new HttpError(400, 'Invalid folder name');
  return name;
}

function validateIcon(value) {
  if (value?.type === 'color' && typeof value.value === 'string' && COLOR.test(value.value))
    return value;
  if (
    value?.type === 'emoji' &&
    typeof value.value === 'string' &&
    value.value.length > 0 &&
    value.value.length <= 8
  )
    return value;
  throw new HttpError(400, 'Invalid folder icon');
}

function validateParentId(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string' || !FOLDER_ID.test(value))
    throw new HttpError(400, 'Invalid parent folder');
  return value;
}

function assertParent(folders, parentId) {
  if (parentId && !folders.some((folder) => folder.id === parentId))
    throw new HttpError(400, 'Parent folder does not exist');
}

function assertUniqueName(folders, name, parentId, exceptId) {
  if (
    folders.some(
      (folder) =>
        folder.id !== exceptId &&
        (folder.parentId ?? null) === parentId &&
        folder.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
    )
  ) {
    throw new HttpError(409, 'A folder with this name already exists here');
  }
}

function assertDepth(folders, parentId, subtree) {
  let depth = 1;
  let current = parentId;
  while (current) {
    depth += 1;
    current = folders.find((folder) => folder.id === current)?.parentId ?? null;
  }
  if (depth + subtree - 1 > MAX_DEPTH) throw new HttpError(400, 'Folder nesting is too deep');
}

function subtreeDepth(folders, id) {
  const children = folders.filter((folder) => folder.parentId === id);
  return children.length === 0
    ? 1
    : 1 + Math.max(...children.map((folder) => subtreeDepth(folders, folder.id)));
}

function descendants(folders, id) {
  const found = new Set();
  const visit = (parentId) => {
    for (const folder of folders.filter((candidate) => candidate.parentId === parentId)) {
      found.add(folder.id);
      visit(folder.id);
    }
  };
  visit(id);
  return found;
}

async function readBody(request) {
  try {
    const value = await request.json();
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new HttpError(400, 'Invalid JSON body');
  }
}

function parseRevision(value) {
  if (!value || !/^\d+$/.test(value)) return null;
  const revision = Number(value);
  return Number.isSafeInteger(revision) && revision > 0 ? revision : null;
}

async function verifyAccess(request, env) {
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) throw new Error('Unauthorized');
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Unauthorized');
  const header = JSON.parse(new TextDecoder().decode(base64Url(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(base64Url(parts[1])));
  const issuer = env.ACCESS_TEAM_DOMAIN.startsWith('https://')
    ? env.ACCESS_TEAM_DOMAIN.replace(/\/$/, '')
    : `https://${env.ACCESS_TEAM_DOMAIN.replace(/\/$/, '')}`;
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw new Error('Unauthorized');
  const allowedAudiences = env.ACCESS_AUD.split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (!claimsAuthorized(payload, issuer, allowedAudiences, Date.now()))
    throw new Error('Unauthorized');
  const key = await accessKey(issuer, header.kid);
  const valid = await crypto.subtle.verify(
    { name: 'RSASSA-PKCS1-v1_5' },
    key,
    base64Url(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  if (!valid) throw new Error('Unauthorized');
  return { email: payload.email.toLowerCase() };
}

async function accessKey(issuer, kid) {
  if (keyCache.expiresAt <= Date.now()) {
    const response = await fetch(`${issuer}/cdn-cgi/access/certs`);
    if (!response.ok) throw new Error('Unauthorized');
    const body = await response.json();
    const entries = await Promise.all(
      (body.keys ?? []).map(async (jwk) => [
        jwk.kid,
        await crypto.subtle.importKey(
          'jwk',
          jwk,
          { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
          false,
          ['verify'],
        ),
      ]),
    );
    keyCache = { expiresAt: Date.now() + 600_000, keys: new Map(entries) };
  }
  const key = keyCache.keys.get(kid);
  if (!key) {
    keyCache.expiresAt = 0;
    throw new Error('Unauthorized');
  }
  return key;
}

function base64Url(value) {
  const padded =
    value.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

function claimsAuthorized(payload, issuer, allowedAudiences, now) {
  if (payload.iss !== issuer || typeof payload.exp !== 'number' || payload.exp * 1000 <= now)
    return false;
  const audience = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audience.some((value) => allowedAudiences.includes(value))) return false;
  return (
    typeof payload.email === 'string' &&
    /@(?:digitalbee\.ai|locus-t\.com\.my)$/i.test(payload.email)
  );
}

export {
  claimsAuthorized,
  descendants,
  parseRevision,
  subtreeDepth,
  validateIcon,
  validateName,
  validateParentId,
};
