/** Circular chevron used as the "go" affordance on large link rows. */
export default function ChevronCircle({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-current text-mist transition-all duration-300 group-hover:translate-x-1 group-hover:border-buoy group-hover:bg-buoy group-hover:text-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
