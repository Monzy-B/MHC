import type { Request, Response } from 'express';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { sendEmail } from '@/server/email';
import { db } from '@/server/db/client';
import { submissions } from '@/server/db/schema';
import { SITE_BASE_URL, getNotificationRecipient } from '@/server/admin-config';

// ─── Multipart parser ─────────────────────────────────────────────────────────

async function parseMultipart(req: Request): Promise<{
  fields: Record<string, string>;
  files: Array<{ filename: string; data: Buffer; mimetype: string }>;
}> {
  return new Promise((resolve, reject) => {
    const boundary = (() => {
      const ct = req.headers['content-type'] ?? '';
      const m = ct.match(/boundary=([^;]+)/);
      return m ? m[1].trim() : null;
    })();

    if (!boundary) {
      reject(new Error('No boundary found'));
      return;
    }

    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('error', reject);
    req.on('end', () => {
      try {
        const body = Buffer.concat(chunks);
        const fields: Record<string, string> = {};
        const files: Array<{ filename: string; data: Buffer; mimetype: string }> = [];

        const boundaryBuf = Buffer.from('--' + boundary);
        const parts: Buffer[] = [];
        let start = 0;

        while (start < body.length) {
          const idx = body.indexOf(boundaryBuf, start);
          if (idx === -1) break;
          const partStart = idx + boundaryBuf.length;
          if (body[partStart] === 0x2d && body[partStart + 1] === 0x2d) break;
          const contentStart = partStart + 2;
          const nextBoundary = body.indexOf(boundaryBuf, contentStart);
          if (nextBoundary === -1) break;
          const partEnd = nextBoundary - 2;
          parts.push(body.slice(contentStart, partEnd));
          start = nextBoundary;
        }

        for (const part of parts) {
          const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
          if (headerEnd === -1) continue;
          const headerStr = part.slice(0, headerEnd).toString('utf-8');
          const bodyBuf = part.slice(headerEnd + 4);

          const dispMatch = headerStr.match(/Content-Disposition:[^\r\n]*name="([^"]+)"/i);
          const filenameMatch = headerStr.match(/Content-Disposition:[^\r\n]*filename="([^"]+)"/i);
          const ctMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);

          if (!dispMatch) continue;
          const fieldName = dispMatch[1];

          if (filenameMatch) {
            files.push({
              filename: filenameMatch[1],
              data: bodyBuf,
              mimetype: ctMatch ? ctMatch[1].trim() : 'application/octet-stream',
            });
          } else {
            fields[fieldName] = bodyBuf.toString('utf-8');
          }
        }

        resolve({ fields, files });
      } catch (e) {
        reject(e);
      }
    });
  });
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const ALLOWED_EXTS = new Set(['.pdf', '.jpg', '.jpeg', '.png']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_FILES = 10;

const submissionTimes = new Map<string, number[]>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const times = (submissionTimes.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (times.length >= 5) return true;
  times.push(now);
  submissionTimes.set(ip, times);
  return false;
}

type SendFailureKind =
  | 'gateway-unreachable'
  | 'gateway-rejected'
  | 'gateway-error'
  | 'no-message-id'
  | 'unknown';

function sendFailureKind(error: unknown): SendFailureKind {
  const message = error instanceof Error ? error.message : '';
  if (message.startsWith('email gateway unreachable')) return 'gateway-unreachable';
  if (message.startsWith('email send succeeded')) return 'no-message-id';
  if (message.startsWith('email send failed: refused')) return 'gateway-rejected';
  if (message.startsWith('email send failed: HTTP 5')) return 'gateway-error';
  if (message.startsWith('email send failed: non-JSON response')) return 'gateway-error';
  if (message.startsWith('email send failed:')) return 'gateway-rejected';
  if (message.startsWith('email send failed')) return 'gateway-error';
  return 'unknown';
}

// ─── Handler ─────────────────────────────────────────────────────────────────

export default async function handler(req: Request, res: Response): Promise<void> {
  const ip =
    (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ??
    req.socket.remoteAddress ??
    'unknown';

  if (isRateLimited(ip)) {
    res.status(429).json({ error: 'Too many submissions. Please wait a moment and try again.' });
    return;
  }

  let fields: Record<string, string>;
  let files: Array<{ filename: string; data: Buffer; mimetype: string }>;

  try {
    ({ fields, files } = await parseMultipart(req));
  } catch {
    res.status(400).json({ error: 'Could not parse submission. Please try again.' });
    return;
  }

  // Honeypot
  if (fields['website'] && fields['website'].trim() !== '') {
    res.status(200).json({ ok: true });
    return;
  }

  const { fullName, phone, email, service, country, message } = fields;
  if (!fullName?.trim() || !phone?.trim() || !email?.trim() || !service?.trim()) {
    res.status(400).json({ error: 'Please fill in all required fields.' });
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 20) {
    res.status(400).json({ error: 'Please enter a valid phone number.' });
    return;
  }

  if (files.length > MAX_FILES) {
    res.status(400).json({ error: `You can upload a maximum of ${MAX_FILES} files.` });
    return;
  }

  for (const file of files) {
    if (file.data.length > MAX_FILE_BYTES) {
      res.status(400).json({ error: `File "${file.filename}" exceeds the 10 MB limit.` });
      return;
    }
    const ext = extname(file.filename).toLowerCase();
    if (!ALLOWED_TYPES.has(file.mimetype) && !ALLOWED_EXTS.has(ext)) {
      res.status(400).json({
        error: `File "${file.filename}" is not allowed. Please upload PDF, JPG, or PNG files only.`,
      });
      return;
    }
  }

  // Save files to private storage
  const submissionId = randomUUID();
  const submissionDir = `/private/submissions/${submissionId}`;
  await mkdir(submissionDir, { recursive: true });

  const savedFiles: Array<{ original: string; saved: string }> = [];
  for (const file of files) {
    const ext = extname(file.filename).toLowerCase() || '.bin';
    const safeName = `${randomUUID()}${ext}`;
    await writeFile(join(submissionDir, safeName), file.data);
    savedFiles.push({ original: file.filename, saved: safeName });
  }

  // Save metadata JSON (kept for backup / direct file access)
  const submittedAt = new Date();
  const meta = {
    submissionId,
    submittedAt: submittedAt.toISOString(),
    fullName: fullName.trim(),
    phone: phone.trim(),
    email: email.trim(),
    service: service.trim(),
    country: (country ?? '').trim(),
    message: (message ?? '').trim(),
    files: savedFiles,
    ip,
  };
  await writeFile(join(submissionDir, 'meta.json'), JSON.stringify(meta, null, 2));

  // Save to database
  try {
    await db.insert(submissions).values({
      submissionId,
      submittedAt,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      service: service.trim(),
      country: (country ?? '').trim() || null,
      message: (message ?? '').trim() || null,
      files: savedFiles,
      fileCount: savedFiles.length,
      status: 'new',
      ip,
    });
  } catch (dbErr) {
    console.error('submissions.db.insert.failed', String(dbErr));
    // Submission is still saved to disk — don't fail the client
  }

  // Send notification email
  const recipient = getNotificationRecipient();
  const viewUrl = `${SITE_BASE_URL}/admin?submission=${submissionId}`;
  const countryDisplay = (country ?? '').trim() || '—';
  const messageDisplay = (message ?? '').trim() || '—';
  const fileNames = savedFiles.map((f) => f.original).join(', ') || 'None';

  const emailHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;color:#1a1a1a;max-width:600px;margin:0 auto;padding:20px">
  <div style="background:#0A1F44;padding:20px 24px;border-radius:8px 8px 0 0">
    <h2 style="color:#ffffff;margin:0;font-size:20px">New Document Submission</h2>
    <p style="color:#a8c4f0;margin:4px 0 0;font-size:14px">MH Consultancy</p>
  </div>
  <div style="background:#f5f8ff;padding:24px;border:1px solid #d0dff5;border-top:none;border-radius:0 0 8px 8px">
    <table style="width:100%;border-collapse:collapse">
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;width:140px;background:#e8f0fe;border-radius:4px">Name</td>
        <td style="padding:10px 12px">${fullName.trim()}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#f0f5ff;border-radius:4px">Phone / WhatsApp</td>
        <td style="padding:10px 12px">${phone.trim()}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#e8f0fe;border-radius:4px">Email</td>
        <td style="padding:10px 12px">${email.trim()}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#f0f5ff;border-radius:4px">Service</td>
        <td style="padding:10px 12px">${service.trim()}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#e8f0fe;border-radius:4px">Country / Type</td>
        <td style="padding:10px 12px">${countryDisplay}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#f0f5ff;border-radius:4px;vertical-align:top">Message</td>
        <td style="padding:10px 12px">${messageDisplay}</td>
      </tr>
      <tr>
        <td style="padding:10px 12px;font-weight:600;color:#0A1F44;background:#e8f0fe;border-radius:4px">Files uploaded</td>
        <td style="padding:10px 12px"><strong>${savedFiles.length}</strong> — ${fileNames}</td>
      </tr>
    </table>

    <div style="margin-top:28px;text-align:center">
      <a href="${viewUrl}"
         style="display:inline-block;background:#3B6FD4;color:#ffffff;text-decoration:none;
                padding:14px 32px;border-radius:6px;font-weight:600;font-size:16px">
        View Submission in Admin
      </a>
      <p style="color:#666;font-size:12px;margin-top:12px">
        You will be asked to sign in if you are not already logged in.
      </p>
    </div>

    <p style="color:#999;font-size:11px;margin-top:24px;border-top:1px solid #d0dff5;padding-top:12px">
      Submission ID: ${submissionId}<br>
      Submitted: ${submittedAt.toUTCString()}
    </p>
  </div>
</body>
</html>`;

  const emailText = `New submission from ${fullName.trim()}
Service: ${service.trim()}
Country: ${countryDisplay}
Phone: ${phone.trim()}
Email: ${email.trim()}
Message: ${messageDisplay}
Files (${savedFiles.length}): ${fileNames}

View submission: ${viewUrl}

Submission ID: ${submissionId}`;

  try {
    const { messageId } = await sendEmail({
      fromName: 'MH Consultancy Website',
      to: recipient,
      replyTo: email.trim(),
      subject: `New submission: ${service.trim()}${countryDisplay !== '—' ? ' — ' + countryDisplay : ''} (${fullName.trim()})`,
      html: emailHtml,
      text: emailText,
    });
    console.log('email.send.ok', { messageId });
  } catch (error) {
    console.error('email.send.failed', { kind: sendFailureKind(error) });
  }

  res.status(200).json({ ok: true, submissionId });
}
