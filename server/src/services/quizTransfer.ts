import type { Question, QuizSnapshot } from '../../../shared/types.ts';
import { makeQuizFile, snapshotFromQuizFile, type QuizFile, type QuizFileAsset } from '../../../shared/quizFile.ts';
import type { Db } from '../db/database.ts';
import type { UploadRow } from '../db/rows.ts';
import { uniqueUploadId } from './uniqueFilename.ts';
import { MAX_UPLOAD_BYTES } from './uploads.ts';
import { newId } from '../utils/ids.ts';
import { badRequest } from '../utils/http.ts';

const IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml']);
const PREFIX = '/uploads/';

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

function uploadId(url: string): string | null {
  if (!url.startsWith(PREFIX)) return null;
  const id = url.slice(PREFIX.length).split(/[?#]/)[0];
  return id && !id.includes('/') && !id.includes('..') ? id : null;
}

function bytesOf(data: ArrayBuffer | Uint8Array): Uint8Array {
  return data instanceof Uint8Array ? data : new Uint8Array(data);
}

function toBase64(data: ArrayBuffer | Uint8Array): string {
  const bytes = bytesOf(data);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function fromBase64(data: string): Uint8Array {
  const binary = atob(data);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function collectImageUrls(snapshot: QuizSnapshot): string[] {
  const urls: string[] = [];
  const add = (url: string | null | undefined) => {
    if (url) urls.push(url);
  };
  add(snapshot.settings?.theme?.backgroundImage);
  for (const q of snapshot.questions) {
    add(q.image);
    add(q.theme?.backgroundImage);
    if (q.type === 'multiple_choice') {
      for (const c of q.choices) add(c.image);
    }
    if (q.type === 'maze') {
      if (q.startMarker?.type === 'image') add(q.startMarker.url);
      if (q.endMarker?.type === 'image') add(q.endMarker.url);
    }
  }
  return urls;
}

function mapSnapshotImages(snapshot: QuizSnapshot, map: (url: string) => string): QuizSnapshot {
  const one = (url: string | null | undefined) => (url ? map(url) : (url ?? null));
  const settings = structuredClone(snapshot.settings);
  if (settings.theme?.backgroundImage) settings.theme.backgroundImage = one(settings.theme.backgroundImage);
  const questions = snapshot.questions.map((q) => {
    const next = structuredClone(q);
    if (next.image) next.image = one(next.image);
    if (next.theme?.backgroundImage) next.theme.backgroundImage = one(next.theme.backgroundImage);
    if (next.type === 'multiple_choice') {
      next.choices = next.choices.map((c) => (c.image ? { ...c, image: one(c.image) } : c));
    }
    if (next.type === 'maze') {
      if (next.startMarker?.type === 'image') next.startMarker = { ...next.startMarker, url: one(next.startMarker.url) ?? next.startMarker.url };
      if (next.endMarker?.type === 'image') next.endMarker = { ...next.endMarker, url: one(next.endMarker.url) ?? next.endMarker.url };
    }
    return next;
  });
  return { ...snapshot, settings, questions };
}

async function storeBytes(db: Db, ownerId: string, name: string, mime: string, bytes: Uint8Array): Promise<string> {
  if (!IMAGE_MIME.has(mime)) throw badRequest('This file contains an unsupported image type');
  if (!bytes.byteLength) throw badRequest('This file contains an invalid embedded image');
  if (bytes.byteLength > MAX_UPLOAD_BYTES) throw badRequest('An image in this file is too large (max 1.9 MB)');
  const id = await uniqueUploadId(db, name, mime);
  await db.run(
    'INSERT INTO uploads (id, owner_id, content_type, size, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    id,
    ownerId,
    mime,
    bytes.byteLength,
    bytes,
    new Date().toISOString(),
  );
  return `${PREFIX}${id}`;
}

function remintQuestion(q: Question): Question {
  const copy = structuredClone(q);
  copy.id = newId();
  if (copy.type === 'multiple_choice') copy.choices = copy.choices.map((c) => ({ ...c, id: newId() }));
  if (copy.type === 'matching') copy.pairs = copy.pairs.map((p) => ({ ...p, id: newId() }));
  if (copy.type === 'sequencing') copy.items = copy.items.map((i) => ({ ...i, id: newId() }));
  return copy;
}

export async function packQuizFile(db: Db, snapshot: QuizSnapshot): Promise<QuizFile> {
  const quiz = structuredClone(snapshot);
  const assets: Record<string, QuizFileAsset> = {};
  for (const url of collectImageUrls(quiz)) {
    const id = uploadId(url);
    if (!id || assets[url]) continue;
    const row = await db.get<Pick<UploadRow, 'content_type' | 'data'>>(
      'SELECT content_type, data FROM uploads WHERE id = ?',
      id,
    );
    if (!row) continue;
    const ext = id.match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase() ?? '';
    assets[url] = {
      name: id,
      mime: row.content_type || EXT_TO_MIME[ext] || 'application/octet-stream',
      data: toBase64(row.data),
    };
  }
  return makeQuizFile(quiz, assets);
}

function parseAssets(raw: unknown): Record<string, QuizFileAsset> {
  if (!raw || typeof raw !== 'object') return {};
  const assets = (raw as QuizFile).assets;
  if (!assets || typeof assets !== 'object') return {};
  const out: Record<string, QuizFileAsset> = {};
  for (const [key, value] of Object.entries(assets)) {
    if (!value || typeof value !== 'object') continue;
    const name = typeof value.name === 'string' && value.name.trim() ? value.name.trim() : key.split('/').pop() || 'image';
    const mime = typeof value.mime === 'string' ? value.mime : '';
    const data = typeof value.data === 'string' ? value.data : '';
    if (!data) throw badRequest('This file contains an invalid embedded image');
    out[key] = { name, mime, data };
  }
  return out;
}

export async function unpackQuizFile(db: Db, ownerId: string, raw: unknown): Promise<QuizSnapshot> {
  let snapshot: QuizSnapshot;
  try {
    snapshot = snapshotFromQuizFile(raw);
  } catch (err) {
    throw badRequest(err instanceof Error ? err.message : 'This file is not a quiz export.');
  }
  const assets = parseAssets(raw);
  const rewritten = new Map<string, string>();
  const resolve = async (url: string) => {
    const cached = rewritten.get(url);
    if (cached) return cached;
    const asset = assets[url];
    let next = url;
    if (asset) {
      const mime = (asset.mime || EXT_TO_MIME[(asset.name.match(/\.[a-z0-9]+$/i)?.[0] ?? '').toLowerCase()] || '').toLowerCase();
      const fallback = MIME_TO_EXT[mime] ?? '.img';
      next = await storeBytes(db, ownerId, asset.name || `image${fallback}`, mime, fromBase64(asset.data));
    }
    rewritten.set(url, next);
    return next;
  };
  const urls = [...new Set(collectImageUrls(snapshot))];
  for (const url of urls) await resolve(url);
  const withImages = mapSnapshotImages(snapshot, (url) => rewritten.get(url) ?? url);
  return { ...withImages, questions: withImages.questions.map(remintQuestion) };
}

export function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\w.\-]+/g, '_') || 'quiz.quizgame.json';
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
