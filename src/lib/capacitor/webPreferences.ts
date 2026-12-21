// The existing Capacitor web group is shared by all Galerows tabs on this
// origin. Keep its key format for installed clients and compatible rollbacks.
const prefix = 'CapacitorStorage.'
const generationKey = 'galerows.privacy.generation'
let generation: string | null | undefined
let invalidate: (() => void) | undefined

// A readwrite IndexedDB transaction serializes synchronous localStorage work
// on browsers without Web Locks. The object store holds no player data.
function transaction<T>(run: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(generationKey, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('mutex')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      try {
        const tx = db.transaction('mutex', 'readwrite')
        let result: T
        tx.oncomplete = () => resolve(result)
        tx.onabort = () => reject(tx.error)
        tx.objectStore('mutex').get(0).onsuccess = () => {
          try { result = run() } catch (error) { reject(error); tx.abort() }
        }
      } catch (error) { reject(error) } finally { db.close() }
    }
  })
}

function stale() {
  if (generation === undefined || generation === localStorage.getItem(generationKey)) return false
  invalidate?.()
  return true
}

export function watchWebReset(onReset: () => void) {
  const events = new AbortController()
  const { signal } = events
  invalidate = () => {
    if (signal.aborted) return
    events.abort()
    onReset()
  }
  window.addEventListener('storage', event => {
    if (event.key === generationKey || event.key === null) stale()
  }, { signal })
  window.addEventListener('pageshow', stale, { signal })
  window.addEventListener('focus', stale, { signal })
  document.addEventListener('visibilitychange', stale, { signal })
  stale()
  return () => { events.abort(); invalidate = undefined }
}

// Bind once, before queueing. Never adopt another generation in a document
// that can still have old Zustand stores, timers or async saves in flight.
function access<T>(run: () => T, obsolete: T): Promise<T> {
  if (generation === undefined) generation = localStorage.getItem(generationKey)
  const guarded = () => stale() ? obsolete : run()
  return navigator.locks
    ? navigator.locks.request(generationKey, guarded)
    : transaction(guarded)
}

function keys() {
  return Object.keys(localStorage).filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length))
}

export const webPreferences = {
  get: (key: string) => access(() => localStorage.getItem(prefix + key), null),
  set: (key: string, value: string) => access(() => localStorage.setItem(prefix + key, value), undefined),
  remove: (key: string) => access(() => localStorage.removeItem(prefix + key), undefined),
  keys: () => access(keys, []),
  clear: (matches: (key: string) => boolean) => access(() => {
    const targets = keys().filter(matches)
    // Fail before deletion if the invalidation marker cannot be persisted.
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    localStorage.setItem(generationKey, Array.from(bytes, n => n.toString(16).padStart(2, '0')).join(''))
    for (const key of targets) localStorage.removeItem(prefix + key)
  }, undefined),
}
