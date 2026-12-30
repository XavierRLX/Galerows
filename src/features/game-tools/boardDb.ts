const database = 'galerows.tools.board'
let generation: number | undefined
// A privacy reset invalidates pending strokes from other tabs in the same transaction.
export function boardRecord(value?: unknown, reset = false) {
  return new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open(database, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('drawing')
    request.onerror = request.onblocked = () => reject(new Error('board'))
    request.onsuccess = () => {
      const db = request.result
      try {
        const tx = db.transaction('drawing', value === undefined ? 'readonly' : 'readwrite')
        const table = tx.objectStore('drawing')
        const version = table.get('generation')
        let result: unknown
        version.onsuccess = () => {
          const current = version.result ?? 0
          if (reset) {
            table.put(current + 1, 'generation')
            table.delete(1)
            return
          }
          generation ??= current
          if (generation !== current) {
            tx.abort()
            return
          }
          if (value === undefined) {
            const read = table.get(1)
            read.onsuccess = () => {
              result = read.result
            }
          } else if (value === null) table.delete(1)
          else table.put(value, 1)
        }
        tx.oncomplete = () => resolve(result)
        tx.onabort = () => reject(tx.error)
      } catch (error) {
        reject(error)
      } finally {
        db.close()
      }
    }
  })
}
export async function clearBoard() {
  if (typeof indexedDB !== 'undefined') await boardRecord(null, true)
}
