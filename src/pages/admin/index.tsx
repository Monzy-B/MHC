import { Helmet } from '@dr.pogodin/react-helmet';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSession, signOut } from '@/lib/auth/auth-client';
import {
  Search,
  LogOut,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  User,
  Phone,
  Mail,
  Globe,
  MessageSquare,
  Calendar,
  Inbox,
  RefreshCw,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface FileEntry {
  original: string;
  saved: string;
}

interface Submission {
  id: number;
  submissionId: string;
  submittedAt: string;
  fullName: string;
  phone: string;
  email: string;
  service: string;
  country: string | null;
  message: string | null;
  files: FileEntry[];
  fileCount: number;
  status: string;
}

const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  in_progress: 'In progress',
  done: 'Done',
};

const STATUS_COLOURS: Record<string, string> = {
  new: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-amber-100 text-amber-800',
  done: 'bg-green-100 text-green-800',
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLOURS[status] ?? 'bg-gray-100 text-gray-700'}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function StatusDropdown({
  submissionId,
  current,
  onChange,
}: {
  submissionId: string;
  current: string;
  onChange: (next: string) => void;
}) {
  const [saving, setSaving] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    setSaving(true);
    try {
      await fetch(`/api/admin/submissions/${submissionId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
        credentials: 'include',
      });
      onChange(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <select
      value={current}
      onChange={handleChange}
      disabled={saving}
      className="text-xs border border-[hsl(var(--border))] rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-[hsl(var(--accent))] disabled:opacity-60"
      aria-label="Change submission status"
    >
      <option value="new">New</option>
      <option value="in_progress">In progress</option>
      <option value="done">Done</option>
    </select>
  );
}

function SubmissionRow({
  sub,
  isOpen,
  onToggle,
  onStatusChange,
}: {
  sub: Submission;
  isOpen: boolean;
  onToggle: () => void;
  onStatusChange: (id: string, status: string) => void;
}) {
  const files = Array.isArray(sub.files) ? sub.files : [];

  function downloadUrl(saved: string) {
    return `/api/admin/submissions/${sub.submissionId}/files/${encodeURIComponent(saved)}`;
  }

  async function downloadAll() {
    for (const f of files) {
      const a = document.createElement('a');
      a.href = downloadUrl(f.saved);
      a.download = f.original;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // Small delay so the browser doesn't block multiple downloads
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  return (
    <div className="border border-[hsl(var(--border))] rounded-xl overflow-hidden bg-white shadow-sm">
      {/* Row header — always visible */}
      <button
        onClick={onToggle}
        className="w-full text-left px-5 py-4 flex items-center gap-3 hover:bg-[hsl(var(--muted))] transition-colors"
        aria-expanded={isOpen}
      >
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto_auto] gap-x-4 gap-y-1 items-center min-w-0">
          <span className="font-semibold text-[hsl(var(--primary))] truncate">{sub.fullName}</span>
          <span className="text-sm text-[hsl(var(--muted-foreground))] truncate">{sub.service}{sub.country ? ` — ${sub.country}` : ''}</span>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">{formatDate(sub.submittedAt)}</span>
          <span className="text-xs text-[hsl(var(--muted-foreground))]">{sub.fileCount} file{sub.fileCount !== 1 ? 's' : ''}</span>
          <StatusBadge status={sub.status} />
        </div>
        <span className="shrink-0 text-[hsl(var(--muted-foreground))]">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      {/* Expanded detail */}
      {isOpen && (
        <div className="border-t border-[hsl(var(--border))] px-5 py-5 bg-[hsl(var(--muted))]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
            <div className="flex flex-col gap-3">
              <Detail icon={<User size={14} />} label="Full name" value={sub.fullName} />
              <Detail icon={<Phone size={14} />} label="Phone / WhatsApp" value={sub.phone} />
              <Detail icon={<Mail size={14} />} label="Email" value={sub.email} />
              <Detail icon={<Globe size={14} />} label="Service" value={`${sub.service}${sub.country ? ' — ' + sub.country : ''}`} />
              <Detail icon={<Calendar size={14} />} label="Submitted" value={formatDate(sub.submittedAt)} />
            </div>
            <div className="flex flex-col gap-3">
              {sub.message && (
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted-foreground))] mb-1">
                    <MessageSquare size={14} />
                    Message
                  </div>
                  <p className="text-sm text-[hsl(var(--foreground))] bg-white rounded-lg p-3 border border-[hsl(var(--border))]">
                    {sub.message}
                  </p>
                </div>
              )}
              <div>
                <div className="text-xs font-semibold text-[hsl(var(--muted-foreground))] mb-2">Status</div>
                <StatusDropdown
                  submissionId={sub.submissionId}
                  current={sub.status}
                  onChange={(next) => onStatusChange(sub.submissionId, next)}
                />
              </div>
            </div>
          </div>

          {/* Files */}
          {files.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-[hsl(var(--primary))]">
                  Uploaded files ({files.length})
                </h4>
                {files.length > 1 && (
                  <button
                    onClick={downloadAll}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--accent))] hover:underline"
                  >
                    <Download size={13} />
                    Download all
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2">
                {files.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-white border border-[hsl(var(--border))] rounded-lg px-4 py-2.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={15} className="shrink-0 text-[hsl(var(--accent))]" />
                      <span className="text-sm truncate">{f.original}</span>
                    </div>
                    <a
                      href={downloadUrl(f.saved)}
                      download={f.original}
                      className="flex items-center gap-1 text-xs font-semibold text-[hsl(var(--accent))] hover:underline shrink-0 ml-3"
                    >
                      <Download size={13} />
                      Download
                    </a>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No files uploaded with this submission.</p>
          )}
        </div>
      )}
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[hsl(var(--muted-foreground))] mb-0.5">
        {icon}
        {label}
      </div>
      <p className="text-sm text-[hsl(var(--foreground))]">{value}</p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { user: sessionUser, isPending } = useSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  // Auto-open a submission linked from email
  useEffect(() => {
    const linked = searchParams.get('submission');
    if (linked) setOpenId(linked);
  }, [searchParams]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isPending && !sessionUser) {
      navigate('/admin/login');
    }
  }, [isPending, sessionUser, navigate]);

  const fetchSubmissions = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const url = q.trim() ? `/api/admin/submissions?search=${encodeURIComponent(q.trim())}` : '/api/admin/submissions';
      const res = await fetch(url, { credentials: 'include' });
      if (res.status === 401) {
        navigate('/admin/login');
        return;
      }
      const data = await res.json() as Submission[];
      setSubmissions(data);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (sessionUser) {
      fetchSubmissions(search);
    }
  }, [sessionUser, fetchSubmissions, search]);

  function handleStatusChange(submissionId: string, next: string) {
    setSubmissions((prev) =>
      prev.map((s) => (s.submissionId === submissionId ? { ...s, status: next } : s)),
    );
  }

  async function handleSignOut() {
    await signOut();
    navigate('/admin/login');
  }

  if (isPending) {
    return (
      <div className="min-h-screen bg-[hsl(var(--muted))] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-[hsl(var(--primary))] border-t-transparent" />
      </div>
    );
  }

  if (!sessionUser) return null;

  return (
    <>
      <Helmet>
        <title>Admin — MH Consultancy</title>
        <meta name="robots" content="noindex,nofollow" />
        <meta name="description" content="MH Consultancy staff portal — manage document submissions." />
      </Helmet>

      <div className="min-h-screen bg-[hsl(var(--muted))]">
        {/* Header */}
        <header className="bg-[hsl(var(--primary))] shadow-md">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-white font-bold text-lg leading-tight">MH Consultancy</h1>
              <p className="text-white/60 text-xs">Staff Portal — Submissions</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white/70 text-sm hidden sm:block">{sessionUser.email}</span>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-white/80 hover:text-white text-sm font-medium transition-colors"
              >
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
            <div className="relative flex-1 w-full sm:max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
              <input
                type="search"
                placeholder="Search by name or phone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--accent))] focus:border-transparent"
              />
            </div>
            <button
              onClick={() => fetchSubmissions(search)}
              className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
              aria-label="Refresh submissions"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            <span className="text-sm text-[hsl(var(--muted-foreground))] ml-auto">
              {submissions.length} submission{submissions.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Content */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-[hsl(var(--primary))] border-t-transparent" />
            </div>
          ) : submissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <Inbox size={48} className="text-[hsl(var(--muted-foreground))] mb-4 opacity-40" />
              <h2 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-1">
                {search ? 'No submissions match your search' : 'No submissions yet'}
              </h2>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {search
                  ? 'Try a different name or phone number.'
                  : 'When clients submit documents, they will appear here.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {submissions.map((sub) => (
                <SubmissionRow
                  key={sub.submissionId}
                  sub={sub}
                  isOpen={openId === sub.submissionId}
                  onToggle={() => setOpenId((prev) => (prev === sub.submissionId ? null : sub.submissionId))}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
