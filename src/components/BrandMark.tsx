export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5 5.5 15.5 16 5 26.5" stroke="#2563EB" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 5.5 27 16 16.5 26.5" stroke="#84CC16" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
