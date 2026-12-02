interface PageLoadingProps {
  label?: string
  className?: string
}

export default function PageLoading({ label = 'Loading…', className = '' }: PageLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-[50vh] flex-1 items-center justify-center gap-3 text-mist ${className}`}
    >
      <span className="relative inline-block h-3 w-3">
        <span className="anim-ping absolute inset-0 rounded-full bg-buoy" />
        <span className="absolute inset-0 rounded-full bg-buoy" />
      </span>
      <span className="type-label">{label}</span>
    </div>
  )
}
