interface PageLoadingProps {
  label?: string
  className?: string
}

export default function PageLoading({ label = 'Loading…', className = '' }: PageLoadingProps) {
  return (
    <div role="status" aria-live="polite" className={`flex min-h-[50vh] flex-1 items-center justify-center gap-3 text-fog ${className}`}>
      <svg className="spinner h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="t-label">{label}</span>
    </div>
  )
}
