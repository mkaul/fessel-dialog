// Sessions in IndexedDB (store "sessions"); the id of the active session
// lives in localStorage so every page opens the same one.
import { db, requestPersistence } from './db.js';
import { settings } from './settings.js';
import { newState } from './engine.js';

const CURRENT = 'current-session';

export async function listSessions() {
  const all = await db.getAll('sessions');
  return all.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

export async function createSession(dialog) {
  const now = new Date().toISOString();
  const session = { id: crypto.randomUUID(), createdAt: now, updatedAt: now, dialogVersion: dialog.version, state: newState(dialog) };
  await db.put('sessions', session);
  settings.set(CURRENT, session.id);
  return session;
}

// The active session; falls back to the most recent one, or creates one.
export async function currentSession(dialog) {
  const id = settings.get(CURRENT);
  let session = id ? await db.get('sessions', id) : null;
  if (!session) session = (await listSessions())[0] || null;
  if (session && !dialog.nodes[session.state?.current]) session = null; // content changed incompatibly
  if (!session) session = await createSession(dialog);
  settings.set(CURRENT, session.id);
  return session;
}

export function setCurrent(id) { settings.set(CURRENT, id); }
export function currentId() { return settings.get(CURRENT); }

export async function saveSession(session, state) {
  const updated = { ...session, state, updatedAt: new Date().toISOString() };
  await db.put('sessions', updated);
  requestPersistence();
  return updated;
}

export async function deleteSession(id) {
  await db.delete('sessions', id);
  if (settings.get(CURRENT) === id) settings.remove(CURRENT);
}
