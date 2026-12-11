export function TrackMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 120" aria-hidden="true">
      <ellipse cx="70" cy="96" rx="42" ry="8" fill="#e8d7b8" opacity="0.7" />
      <path d="M18 58c8-18 22-28 34-18 4 3 6 9 4 16-8 18-24 28-36 18-4-3-5-9-2-16z" fill="#f8b658" opacity="0.35" />
      <path d="M108 34c10-12 24-12 30 2 3 7 0 14-8 18-14 8-28 4-32-8-2-6 2-10 10-12z" fill="#f5dfbc" />
      <path d="M96 22l8-8M108 18l10 1M98 34l10 6" stroke="#f8b658" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="34" y="36" width="58" height="46" rx="7" fill="#f5dfbc" stroke="#1e2719" strokeWidth="2.2" />
      <path d="M34 50h58" stroke="#1e2719" strokeWidth="2.2" />
      <path d="M50 36v-9h26v9" fill="none" stroke="#1e2719" strokeWidth="2.2" />
      <circle cx="63" cy="64" r="8" fill="#1e2719" />
      <path d="M59 61h8M63 57v8" stroke="#f8b658" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="98" cy="72" r="18" fill="#f6eee0" stroke="#1e2719" strokeWidth="2.4" />
      <circle cx="98" cy="72" r="9" fill="none" stroke="#d26e36" strokeWidth="2.6" />
      <path d="M110 84l12 12" stroke="#1e2719" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

export function InfoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <circle cx="12" cy="12" r="10" fill="#1e2719" />
      <path d="M12 10.5v6" stroke="#f6eee0" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="7.5" r="1.2" fill="#f6eee0" />
    </svg>
  );
}

export function PinMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function UserMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 19c1.6-3.2 4-4.8 7-4.8S17.4 15.8 19 19" strokeLinecap="round" />
    </svg>
  );
}

export function SmileLine({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 10" aria-hidden="true">
      <path d="M2 3c18 8 40 8 58 0s40-8 58 0" fill="none" stroke="#d26e36" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
