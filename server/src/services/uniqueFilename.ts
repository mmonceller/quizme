import type { Db } from '../db/database.ts';

const MIME_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

function sanitizeFilename(originalName: string, fallbackExt: string): { stem: string; ext: string } {
  const base = (originalName.replace(/\\/g, '/').split('/').pop() || 'image').trim();
  let ext = (base.match(/\.[a-z0-9]+$/i)?.[0] ?? '').toLowerCase().replace(/[^.a-z0-9]/g, '');
  if (!ext || ext === '.') ext = fallbackExt.startsWith('.') ? fallbackExt : `.${fallbackExt}`;
  let stem = base
    .slice(0, base.length - (base.match(/\.[a-z0-9]+$/i)?.[0].length ?? 0))
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (!stem) stem = 'image';
  return { stem, ext };
}

/** Upload id that keeps the original filename. If that id exists, uses `name-2.ext`, `name-3.ext`, … */
export async function uniqueUploadId(db: Db, originalName: string, mime?: string): Promise<string> {
  const fallbackExt = (mime && MIME_EXT[mime.toLowerCase()]) || '.img';
  const { stem, ext } = sanitizeFilename(originalName, fallbackExt);
  const taken = async (id: string) => !!(await db.get('SELECT id FROM uploads WHERE id = ?', id));
  const first = `${stem}${ext}`;
  if (!(await taken(first))) return first;
  for (let n = 2; n < 10_000; n++) {
    const candidate = `${stem}-${n}${ext}`;
    if (!(await taken(candidate))) return candidate;
  }
  return `${stem}-${Date.now()}${ext}`;
}
