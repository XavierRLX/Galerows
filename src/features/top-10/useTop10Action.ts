import { useRef, useState } from 'react'

export function useTop10Action() {
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')
  async function run(action: () => Promise<void>) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setFailure('')
    try {
      await action()
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  return { busy, failure, run }
}
