import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { submissions } from '@/server/db/schema';
import { desc, like, or } from 'drizzle-orm';
import { getAuth } from '@/lib/auth/auth';

export default async function handler(req: Request, res: Response): Promise<void> {
  const sessionData = await getAuth().api.getSession({
    headers: new Headers(req.headers as Record<string, string>),
  }).catch(() => null);

  if (!sessionData?.user) {
    res.status(401).json({ error: 'Unauthorised' });
    return;
  }

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  let rows;
  if (search.length > 0) {
    const pattern = `%${search}%`;
    rows = await db
      .select()
      .from(submissions)
      .where(or(like(submissions.fullName, pattern), like(submissions.phone, pattern)))
      .orderBy(desc(submissions.submittedAt));
  } else {
    rows = await db
      .select()
      .from(submissions)
      .orderBy(desc(submissions.submittedAt));
  }

  res.json(rows);
}
