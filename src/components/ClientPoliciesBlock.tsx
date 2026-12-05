import { AlertTriangle, ShieldCheck } from 'lucide-react';

const responsibilities = [
  'Provide accurate and truthful information.',
  'Submit complete documentation.',
  'Follow instructions provided by our consultant.',
  'Attend appointments when required.',
];

const policies = [
  'We do not guarantee visa approval.',
  'All decisions are made by embassies and immigration authorities.',
  'Our services include consultation, documentation and application processing.',
  'Processing time may vary depending on the country and case.',
  'Clients must comply with all legal and immigration requirements.',
];

export default function ClientPoliciesBlock() {
  return (
    <div id="important-policies" className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-10">
      {/* Client Responsibilities */}
      <div className="bg-[hsl(var(--muted))] rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-[hsl(var(--accent))]/10 flex items-center justify-center shrink-0">
            <ShieldCheck size={16} className="text-[hsl(var(--accent))]" />
          </div>
          <h3 className="text-sm font-bold text-[hsl(var(--primary))]">Client Responsibilities</h3>
        </div>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mb-3 leading-relaxed">
          To ensure a smooth process, clients must:
        </p>
        <ul className="space-y-2 mb-3">
          {responsibilities.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[hsl(var(--accent))] shrink-0" />
              <span className="text-xs text-[hsl(var(--foreground))] leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs text-[hsl(var(--muted-foreground))] italic leading-relaxed">
          Incomplete or incorrect documents may lead to delays or rejection.
        </p>
      </div>

      {/* Important Policies */}
      <div className="bg-[hsl(var(--primary))]/5 border border-[hsl(var(--primary))]/10 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-[hsl(var(--primary))]/10 flex items-center justify-center shrink-0">
            <AlertTriangle size={16} className="text-[hsl(var(--primary))]" />
          </div>
          <h3 className="text-sm font-bold text-[hsl(var(--primary))]">Important Policies</h3>
        </div>
        <ul className="space-y-2">
          {policies.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[hsl(var(--primary))]/40 shrink-0" />
              <span className="text-xs text-[hsl(var(--foreground))] leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
