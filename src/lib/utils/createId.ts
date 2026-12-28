/** Generate the same UUID v4 format in secure contexts and local HTTP previews. */
export function createId(prefix = 'id') {
  if (typeof crypto.randomUUID === 'function') return `${prefix}-${crypto.randomUUID()}`

  // getRandomValues is also available in non-secure browser contexts.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${prefix}-${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
