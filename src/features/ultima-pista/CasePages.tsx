import { paginate } from './paginate'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

export function Pager({
  index,
  total,
  change,
}: {
  index: number
  total: number
  change: (index: number) => void
}) {
  const { t } = useTranslation('ultima-pista')
  return (
    <nav className="up-pages" aria-label={t('page')}>
      <button disabled={!index} aria-label={t('prev')} onClick={() => change(index - 1)}>
        <ChevronLeft />
      </button>
      <span aria-live="polite">
        {index + 1} / {total}
      </span>
      <button disabled={index + 1 >= total} aria-label={t('forward')} onClick={() => change(index + 1)}>
        <ChevronRight />
      </button>
    </nav>
  )
}

export function CasePages({ text, front = false }: { text: string; front?: boolean }) {
  const { i18n } = useTranslation()
  const box = useRef<HTMLDivElement>(null)
  const [pages, setPages] = useState([text])
  // Anchor the reader to the first character of the selected page across reflows.
  const [offset, setOffset] = useState(0)
  const starts = [0]
  for (let i = 1; i < pages.length; i++) starts.push(starts[i - 1] + pages[i - 1].length)
  const page = starts.reduce((current, start, i) => (start <= offset ? i : current), 0)
  useLayoutEffect(() => {
    const el = box.current!
    let active = true
    function measure() {
      if (!active || !el.clientHeight) return
      const sample = document.createElement('p')
      sample.setAttribute('aria-hidden', 'true')
      sample.style.cssText = 'position:absolute;visibility:hidden;inset:0 0 auto;'
      el.append(sample)
      const fits = (value: string, height: number) => {
        sample.textContent = value
        return sample.offsetHeight <= height
      }
      // Use layout dimensions independent of the draw animation's rotation.
      const height = el.clientHeight
      const result = fits(text, height)
        ? [text]
        : paginate(text, i18n.language, (value) => fits(value, height - 48))
      sample.remove()
      setPages((old) =>
        old.length === result.length && old.every((part, i) => part === result[i]) ? old : result,
      )
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(el)
    document.fonts?.ready.then(measure)
    document.fonts?.addEventListener('loadingdone', measure)
    window.addEventListener('resize', measure)
    return () => {
      active = false
      observer?.disconnect()
      document.fonts?.removeEventListener('loadingdone', measure)
      window.removeEventListener('resize', measure)
    }
  }, [text, i18n.language])
  return (
    <div ref={box} className={'up-pagesbox' + (front ? ' front' : '')}>
      <div className="up-text" key={page}>
        <p aria-live="polite">{pages[page]}</p>
      </div>
      {pages.length > 1 && <Pager index={page} total={pages.length} change={(i) => setOffset(starts[i])} />}
    </div>
  )
}
