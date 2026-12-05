import type { Request, Response } from 'express';
import { createReadStream, existsSync } from 'node:fs';
import { join, extname, basename } from 'node:path';
import { db } from '@/server/db/client';
import { submissions } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { getAuth } from '@/lib/auth/auth';

const MIME: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

export default async function handler(
  req: Request<{ id: string; filename: string }>,
  res: Response,
): Promise<void> {
  const sessionData = await getAuth().api.getSession({
    headers: new Headers(req.headers as Record<string, string>),
  }).catch(() => null);

  if (!sessionData?.user) {
    res.status(401).json({ error: 'Unauthorised' });
    return;
  }

  const { id: submissionId, filename } = req.params;

  const rows = await db
    .select()
    .from(submissions)
    .where(eq(submissions.submissionId, submissionId))
    .limit(1);

  if (rows.length === 0) {
    res.status(404).json({ error: 'Submission not found.' });
    return;
  }

  const sub = rows[0];
  const fileEntry = (sub.files as Array<{ original: string; saved: string }>).find(
    (f) => f.saved === filename,
  );

  if (!fileEntry) {
    res.status(404).json({ error: 'File not found in this submission.' });
    return;
  }

  const filePath = join('/private/submissions', submissionId, filename);
  if (!existsSync(filePath)) {
    res.status(404).json({ error: 'File not found on disk.' });
    return;
  }

  const ext = extname(filename).toLowerCase();
  const contentType = MIME[ext] ?? 'application/octet-stream';
  const safeOriginal = basename(fileEntry.original).replace(/[^a-zA-Z0-9._\- ]/g, '_');

  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${safeOriginal}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  createReadStream(filePath).pipe(res);
}
