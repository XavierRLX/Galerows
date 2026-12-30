export function KitIcon({ large = false }: { large?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={large ? '-10 -14 70 66' : '0 0 48 48'}
      fill="none"
      stroke="#211a2c"
      strokeWidth="3"
      strokeLinejoin="round"
    >
      <path d="M14 13V7Q14 4 18 4H27Q31 4 31 8V12" />
      <path d="M7 29L3 15Q2 12 6 11L37 8Q41 8 41 12L43 26Z" fill="#b8a0ff" />
      {large && (
        <g>
          <path fill="#ffac64" d="M14 28L-1 1L0 -8L7 -3L21 24Z" />
          <path fill="#ff7897" d="M29 20L32 7A6 6 0 1 1 39 7L44 20Z" />
          <path
            fill="#d2f86a"
            stroke="none"
            d="M13 0L16 -10L19 0L26 2L19 5L16 12L13 5L6 2ZM47 9L50 0L53 9L60 12L53 15L50 22L47 15L40 12Z"
          />
        </g>
      )}
      <path d="M4 21H44L42 39Q42 43 38 43H10Q6 43 6 39Z" fill="#ffb450" />
      <rect x="16" y="15" width="23" height="23" rx="5" transform="rotate(12 27 26)" fill="white" />
      <path d="M22 20h.1M27 26h.1M32 32h.1" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
