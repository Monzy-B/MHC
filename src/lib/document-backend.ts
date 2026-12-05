import { createClient, type User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

const projectUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const documentBackend = projectUrl && publishableKey ? createClient(projectUrl, publishableKey) : null;

export interface StaffSubmission {
  submissionId: string;
  submittedAt: string;
  fullName: string;
  phone: string;
  email: string;
  service: string;
  country: string | null;
  message: string | null;
  files: Array<{ original: string; saved: string }>;
  fileCount: number;
  status: string;
  extraFields?: Record<string, string>;
}

interface UploadSession {
  id: string;
  token: string;
  uploads: Array<{ path: string; token: string; type: string }>;
}

async function submitRequest<T>(payload: object): Promise<T> {
  const response = await fetch(`${projectUrl}/functions/v1/submit-documents`, {
    method: 'POST',
    headers: { apikey: publishableKey!, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The submission could not be saved. Please try again.');
  return data as T;
}

export async function submitDocuments(form: FormData, files: File[]) {
  if (!documentBackend) throw new Error('Document uploads are unavailable.');
  const fields = Object.fromEntries(form.entries());
  const { id, token, uploads } = await submitRequest<UploadSession>({
    action: 'prepare',
    ...fields,
    consent: fields.consent === 'true',
    extraFields: { companyType: fields.companyType, businessActivity: fields.businessActivity },
    files: files.map(file => ({ name: file.name, size: file.size })),
  });

  for (const [index, { path, token: uploadToken, type }] of uploads.entries()) {
    const file = files[index];
    const { error } = await documentBackend.storage.from('client-documents')
      .uploadToSignedUrl(path, uploadToken, file.slice(0, file.size, type), { contentType: type });
    if (error) throw new Error('A document did not upload. Check your connection and try again.');
  }
  return submitRequest<{ ok: true; submissionId: string }>({ action: 'complete', id, token });
}

export function useDocumentStaffSession() {
  const [user, setUser] = useState<User | null>(null);
  const [isPending, setIsPending] = useState(true);
  useEffect(() => {
    if (!documentBackend) return;
    const { data: { subscription } } = documentBackend.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsPending(false);
    });
    return () => subscription.unsubscribe();
  }, []);
  return { user, isPending };
}

export async function signInDocumentStaff(email: string, password: string) {
  if (!documentBackend) return false;
  const { error } = await documentBackend.auth.signInWithPassword({ email, password });
  if (error) return false;
  const { data, error: staffError } = await documentBackend.rpc('mhc_is_staff');
  if (!staffError && data === true) return true;
  await documentBackend.auth.signOut({ scope: 'local' });
  return false;
}

const caseColumns = 'submissionId:submission_id,submittedAt:submitted_at,fullName:full_name,phone,email,service,country,message,files,fileCount:file_count,status,extraFields:extra_fields';

export async function listDocumentSubmissions(search: string, signal: AbortSignal) {
  const client = documentBackend!;
  const query = client.from('mhc_submissions').select(caseColumns)
    .not('submitted_at', 'is', null).order('submitted_at', { ascending: false });
  const term = search.trim().slice(0, 160);
  if (term) {
    const escaped = term.replace(/[\\%_"]/g, value => '\\' + value);
    query.or(`full_name.ilike."%${escaped}%",phone.ilike."%${escaped}%"`);
  }
  const { data, error } = await query.abortSignal(signal);
  if (error) throw new Error('Unable to load submissions. Please try again.');
  return data as StaffSubmission[];
}

export async function updateDocumentStatus(submissionId: string, status: string) {
  const { error } = await documentBackend!.from('mhc_submissions').update({ status })
    .eq('submission_id', submissionId).select('submission_id').single();
  if (error) throw new Error('Unable to save the status. Please try again.');
}

export async function downloadDocument(path: string, filename: string) {
  const { data, error } = await documentBackend!.storage.from('client-documents')
    .download(path, {}, { cache: 'no-store' });
  if (error) throw new Error('Could not download this document. Please try again.');
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
