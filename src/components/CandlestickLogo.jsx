export default function CandlestickLogo({ size = 72, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      className={className}
      role="img"
      aria-label="tradebro candlestick logo"
    >
      <path d="M16 18v36M36 10v52M56 22v32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <rect x="9" y="27" width="14" height="18" rx="4" fill="currentColor" />
      <rect x="29" y="18" width="14" height="32" rx="4" fill="currentColor" />
      <rect x="49" y="31" width="14" height="14" rx="4" fill="currentColor" />
      <path d="M12 58h48" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
    </svg>
  )
}
