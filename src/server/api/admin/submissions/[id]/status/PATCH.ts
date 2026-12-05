import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { submissions } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { getAuth } from '@/lib/auth/auth';

const VALID_STATUSES = new Set(['new', 'in_progress', 'done']);

export default async function handler(req: Request<{ id: string }>, res: Response): Promise<void> {
  const sessionData = await getAuth().api.getSession({
    headers: new Headers(req.headers as Record<string, string>),
  }).catch(() => null);

  if (!sessionData?.user) {
    res.status(401).json({ error: 'Unauthorised' });
    return;
  }

  const { status } = req.body as { status?: string };
  if (!status || !VALID_STATUSES.has(status)) {
    res.status(400).json({ error: 'Invalid status. Must be new, in_progress, or done.' });
    return;
  }

  const submissionId = req.params.id;
  const result = await db
    .update(submissions)
    .set({ status })
    .where(eq(submissions.submissionId, submissionId));

  if (result[0].affectedRows === 0) {
    res.status(404).json({ error: 'Submission not found.' });
    return;
  }

  res.json({ ok: true });
}
