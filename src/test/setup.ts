import '@testing-library/jest-dom/vitest'
import { webcrypto } from 'node:crypto'

// jsdom provides getRandomValues but not SubtleCrypto. G4-lite hashes the public
// short room code in production Android's secure WebView; future Vitest runs need
// an equivalent deterministic digest, without changing the application build.
if (!globalThis.crypto.subtle) {
  Object.defineProperty(globalThis.crypto, 'subtle', {
    configurable: true,
    value: webcrypto.subtle,
  })
}

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
})

// jsdom has neither Web Locks nor IndexedDB. Serialize the same exclusive
// callbacks here. Browser QA also exercises the real IndexedDB fallback.
if (!navigator.locks) {
  let previous: Promise<unknown> = Promise.resolve()
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_name: string, run: () => unknown) => {
        const next = previous.then(run)
        previous = next.catch(() => {})
        return next
      },
    },
  })
}
