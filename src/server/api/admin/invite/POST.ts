/**
 * POST /api/admin/invite
 *
 * Creates a new staff account. Only callable by an already-authenticated staff member,
 * OR by supplying the one-time ADMIN_SETUP_TOKEN secret (for bootstrapping the first account).
 *
 * Body: { email: string, name?: string, password: string, setupToken?: string }
 */
import type { Request, Response } from 'express';
import { getAuth } from '@/lib/auth/auth';
import { getSecret } from '#airo/secrets';

export default async function handler(req: Request, res: Response): Promise<void> {
  const { email, name, password, setupToken } = req.body as {
    email?: string;
    name?: string;
    password?: string;
    setupToken?: string;
  };

  // Authorization: either a valid session OR the one-time setup token
  let authorised = false;

  const configuredSetupToken = getSecret('ADMIN_SETUP_TOKEN') as string | undefined;
  if (setupToken && configuredSetupToken && setupToken === configuredSetupToken) {
    authorised = true;
  } else {
    const sessionData = await getAuth().api.getSession({
      headers: new Headers(req.headers as Record<string, string>),
    }).catch(() => null);
    if (sessionData?.user) authorised = true;
  }

  if (!authorised) {
    res.status(401).json({ error: 'Unauthorised' });
    return;
  }

  if (!email?.trim() || !password?.trim()) {
    res.status(400).json({ error: 'email and password are required.' });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }

  try {
    await getAuth().api.signUpEmail({
      body: {
        email: email.trim().toLowerCase(),
        password,
        name: name?.trim() ?? email.trim(),
      },
    });
    res.status(201).json({ ok: true, message: `Staff account created for ${email.trim()}.` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('already exists') || msg.toLowerCase().includes('duplicate')) {
      res.status(409).json({ error: 'An account with that email already exists.' });
    } else {
      console.error('admin.invite.error', msg);
      res.status(500).json({ error: 'Could not create account. Please try again.' });
    }
  }
}
