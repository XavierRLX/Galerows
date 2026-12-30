export function randomIndex(size: number) {
  if (!Number.isSafeInteger(size) || size < 1 || size > 2 ** 32) throw RangeError()
  const limit = 2 ** 32 - (2 ** 32 % size)
  let n: number
  do {
    n = crypto.getRandomValues(new Uint32Array(1))[0]
  } while (n >= limit)
  return n % size
}
export function shuffled<T>(entries: T[], pick = randomIndex) {
  const list = [...entries]
  for (let i = list.length - 1; i > 0; i--) {
    const j = pick(i + 1)
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
export const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-')
export const colors = ['#c2a6ff', '#d2f86a', '#ff9f82', '#75d9ed', '#ffc766', '#f9a3d0']
export function integer(text: string, min = 1, max = 999999) {
  const n = Number(text)
  return /^-?\d+$/.test(text) && Number.isSafeInteger(n) && n >= min && n <= max ? n : null
}
export function roll(faces: number, count: number, pick = randomIndex) {
  const values = Array.from({ length: count }, () => pick(faces) + 1)
  return { faces, values, total: values.reduce((a, b) => a + b, 0) }
}
export function flip(pick = randomIndex) {
  return pick(2) === 0 ? 'heads' : 'tails'
}
export function nextNumber(low: number, high: number, used: number[], pick = randomIndex) {
  const remaining = high - low + 1 - used.length
  if (remaining <= 0) return null
  let n = low + pick(remaining)
  for (const skip of [...used].sort((a, b) => a - b)) {
    if (skip > n) break
    n++
  }
  return n
}
