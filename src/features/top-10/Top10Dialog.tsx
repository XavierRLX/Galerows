import { useEffect, useRef, type PropsWithChildren } from 'react'
import { Button } from '../../components/ui/Button'

export function Top10Dialog({ title, close, children }: PropsWithChildren<{ title: string; close: () => void }>) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.open = true
    return () => dialog.close?.()
  }, [])
  return (
    <dialog ref={ref} className="ten-dialog" role="dialog" aria-label={title} onCancel={close}>
      <header>
        <h2>{title}</h2>
        <Button variant="secondary" onClick={close}>
          Fechar
        </Button>
      </header>
      {children}
    </dialog>
  )
}
