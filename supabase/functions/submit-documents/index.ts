import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const buckets = "client-documents";
const maxFileBytes = 10 * 1024 * 1024;
const maxFiles = 10;
const types: Record<string, string> = {
  pdf: "application/pdf",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
};
const signatures: Record<string, number[]> = {
  "application/pdf": [37, 80, 68, 70, 45],
  "image/jpeg": [255, 216, 255],
  "image/png": [137, 80, 78, 71, 13, 10, 26, 10],
};
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const apiUrl = Deno.env.get("SUPABASE_URL")!;
const projectKey = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ??
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(apiUrl, projectKey, { auth: { persistSession: false, autoRefreshToken: false } });
const storage = admin.storage.from(buckets);
const siteUrl = (Deno.env.get("SITE_BASE_URL") ?? "").replace(/\/$/, "");

interface FileRecord {
  original: string;
  saved: string;
  size: number;
  type: string;
}

class RequestError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new RequestError(400, "Invalid submission.");
  }
  return value as Record<string, unknown>;
}

async function readRequest(request: Request) {
  const reader = request.body?.getReader();
  if (!reader || !request.headers.get("content-type")?.startsWith("application/json")) {
    throw new RequestError(400, "Invalid submission.");
  }
  if (Number(request.headers.get("content-length")) > 20_000) {
    await reader.cancel();
    throw new RequestError(413, "The form details are too long.");
  }
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 20_000) {
      await reader.cancel();
      throw new RequestError(413, "The form details are too long.");
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return asObject(JSON.parse(text + decoder.decode()));
  } catch {
    throw new RequestError(400, "Invalid submission.");
  }
}

function field(data: Record<string, unknown>, key: string, limit: number, required = false) {
  const value = data[key];
  const trimmed = typeof value === "string" ? value.trim() : "";
  if ((required && !trimmed) || trimmed.length > limit) {
    throw new RequestError(400, "Check the required fields and keep the message brief.");
  }
  return trimmed;
}

function fileList(data: unknown, id: string): FileRecord[] {
  if (!Array.isArray(data) || data.length > maxFiles) {
    throw new RequestError(400, "You can upload up to 10 files.");
  }
  return data.map((item) => {
    const file = asObject(item);
    const original = field(file, "name", 180, true).replace(/[\u0000-\u001f\u007f/\\]/g, "_");
    const ext = original.split(".").pop()?.toLowerCase() ?? "";
    const type = Object.hasOwn(types, ext) ? types[ext] : undefined;
    const size = file.size;
    if (!original.includes(".") || !type || typeof size !== "number" ||
        !Number.isInteger(size) || size < 1 || size > maxFileBytes) {
      throw new RequestError(400, "Choose PDF, JPG or PNG files up to 10 MB each.");
    }
    return { original, saved: `mhc/${id}/${crypto.randomUUID()}.${ext}`, size, type };
  });
}

async function limit(request: Request) {
  const address = request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
  const bytes = new TextEncoder().encode(projectKey + ":" + address);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const { data, error } = await admin.rpc("mhc_take_upload_slot", { request_fingerprint: fingerprint });
  if (error) throw new Error("rate-check");
  if (!data) throw new RequestError(429, "Too many attempts. Please try again in a minute.");
}

async function cleanExpiredDrafts() {
  const expiry = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
  const { data } = await admin.from("mhc_submissions").select("submission_id,files")
    .is("submitted_at", null).lt("created_at", expiry).limit(5);
  for (const draft of data ?? []) {
    const paths = (draft.files as FileRecord[]).map((file) => file.saved);
    if (paths.length) {
      const { error } = await storage.remove(paths);
      if (error) continue;
    }
    await admin.from("mhc_submissions").delete().eq("submission_id", draft.submission_id)
      .is("submitted_at", null);
  }
}

async function prepare(body: Record<string, unknown>, request: Request) {
  await limit(request);
  if (body.website || body.consent !== true) throw new RequestError(400, "Consent is required.");
  const fullName = field(body, "fullName", 160, true);
  const phone = field(body, "phone", 48, true);
  const email = field(body, "email", 254, true);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{7,20}$/.test(phone.replace(/\D/g, ""))) {
    throw new RequestError(400, "Check your phone number and email address.");
  }
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const files = fileList(body.files, id);
  const extra = asObject(body.extraFields ?? {});
  await cleanExpiredDrafts();
  const { error } = await admin.from("mhc_submissions").insert({
    submission_id: id,
    upload_token: token,
    full_name: fullName,
    phone,
    email,
    service: field(body, "service", 160, true),
    country: field(body, "country", 120) || null,
    message: field(body, "message", 4000) || null,
    extra_fields: {
      companyType: field(extra, "companyType", 160),
      businessActivity: field(extra, "businessActivity", 160),
    },
    files,
    file_count: files.length,
  });
  if (error) throw new Error("draft-create");
  try {
    const uploads = await Promise.all(files.map(async file => {
      const { data, error } = await storage.createSignedUploadUrl(file.saved);
      if (error || !data) throw new Error("sign-upload");
      return { path: data.path, token: data.token, type: file.type };
    }));
    return { id, token, uploads };
  } catch (error) {
    await admin.from("mhc_submissions").delete().eq("submission_id", id);
    throw error;
  }
}

async function notify(id: string) {
  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("SUBMISSION_FROM_EMAIL");
  const recipient = Deno.env.get("NOTIFICATION_RECIPIENT_EMAIL");
  if (!key || !from || !recipient) return false;
  try {
    const delivered = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `mhc-submission-${id}`,
      },
      body: JSON.stringify({
        from: `MH Consultancy <${from}>`,
        to: [recipient],
        subject: "New document submission from the MH Consultancy website",
        text: `Reference: ${id}\n\nSign in to view the submission:\n${siteUrl}/admin?submission=${id}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!delivered.ok) {
      console.error("submission.notification.rejected", delivered.status);
      return false;
    }
    const { error } = await admin.from("mhc_submissions")
      .update({ notification_sent_at: new Date().toISOString() }).eq("submission_id", id);
    if (error) console.error("submission.notification.timestamp_failed");
    return true;
  } catch {
    console.error("submission.notification.unavailable");
    return false;
  }
}

async function complete(body: Record<string, unknown>) {
  const { id, token } = body;
  if (typeof id !== "string" || !uuid.test(id) || typeof token !== "string" || !uuid.test(token)) {
    throw new RequestError(400, "Invalid upload session.");
  }
  const { data, error } = await admin.from("mhc_submissions")
    .select("created_at,submitted_at,notification_sent_at,files")
    .eq("submission_id", id).eq("upload_token", token).maybeSingle();
  if (error) throw new Error("draft-read");
  if (!data) throw new RequestError(404, "Upload session not found. Please submit again.");
  if (!data.submitted_at) {
    if (Date.now() - Date.parse(data.created_at) >= 2 * 60 * 60 * 1000) {
      throw new RequestError(410, "Your upload session expired. Please submit again.");
    }
    for (const file of data.files as FileRecord[]) {
      const { data: blob, error } = await storage.download(file.saved);
      if (error || !blob) throw new RequestError(409, "A document did not finish uploading. Please try again.");
      const signature = signatures[file.type];
      const actual = new Uint8Array(await blob.slice(0, signature.length).arrayBuffer());
      if (blob.size !== file.size || !signature.every((byte, index) => actual[index] === byte)) {
        await storage.remove([file.saved]);
        throw new RequestError(400, "A document could not be verified. Please choose a valid PDF, JPG or PNG.");
      }
    }
    const { error: saveError } = await admin.from("mhc_submissions")
      .update({ submitted_at: new Date().toISOString() }).eq("submission_id", id).is("submitted_at", null);
    if (saveError) throw new Error("submission-finalize");
  }
  const recent = Date.now() - Date.parse(data.submitted_at ?? new Date().toISOString()) < 23 * 60 * 60 * 1000;
  const notified = Boolean(data.notification_sent_at) || (recent && await notify(id));
  return { ok: true, submissionId: id, notified };
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  const allowed = siteUrl.startsWith("https://") && origin === siteUrl;
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    ...(allowed ? {
      "Access-Control-Allow-Origin": siteUrl,
      "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
    } : {}),
  };
  const json = (data: object, status = 200) => new Response(JSON.stringify(data), { status, headers });
  if (!allowed) return json({ error: "This site is not configured for uploads." }, 403);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json({ error: "Use POST." }, 405);
  try {
    const body = await readRequest(request);
    if (body.action === "prepare") return json(await prepare(body, request));
    if (body.action === "complete") return json(await complete(body));
    return json({ error: "Invalid submission." }, 400);
  } catch (error) {
    if (error instanceof RequestError) return json({ error: error.message }, error.status);
    console.error("submission.processing_failed");
    return json({ error: "Unable to save your submission. Please try again." }, 503);
  }
});
