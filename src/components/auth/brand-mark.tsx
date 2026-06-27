export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <rect x="4" y="6" width="24" height="22" rx="5" stroke="currentColor" strokeWidth="2" />
      <path d="M4 12h24" stroke="currentColor" strokeWidth="2" />
      <path d="M10 3v6M22 3v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 19l3 3 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
