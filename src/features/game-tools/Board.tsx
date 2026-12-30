import { useRef, useLayoutEffect, useState, useEffect, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/ui/Button'
import { Frame, Check } from './Ui'
import { board, travel, width, height, paint, position, type Stroke } from './board.model'
import { toolStore } from './store'
const store = toolStore('lousa', board, {
  color: '#171026',
  size: 9,
  erase: false,
  past: [],
  future: [],
  base: null,
})
export default function Board() {
  const state = store.useTool(),
    { data: d, patch } = state,
    { t } = useTranslation('kit')
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useRef<{ id: number; stroke: Stroke } | null>(null)
  const [url, setUrl] = useState('')
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    if (d.base) ctx.putImageData(d.base, 0, 0)
    for (const s of d.past) paint(ctx, s)
  }, [d.past, d.base, state.ready])
  useLayoutEffect(() => {
    function flush() {
      const current = active.current
      if (current) {
        active.current = null
        void patch({ past: [...store.get().past, current.stroke], future: [] })
      }
    }
    window.addEventListener('pagehide', flush)
    return () => {
      flush()
      window.removeEventListener('pagehide', flush)
    }
  }, [patch])
  function begin(e: PointerEvent<HTMLCanvasElement>) {
    if (active.current || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    active.current = { id: e.pointerId, stroke: { color: d.color, size: d.size, erase: d.erase, points: [] } }
    draw(e)
  }
  function draw(e: PointerEvent<HTMLCanvasElement>) {
    const current = active.current
    if (current?.id !== e.pointerId) return
    const el = e.currentTarget,
      ctx = el.getContext('2d')
    if (!ctx) return
    const points = current.stroke.points
    const point = position(el.getBoundingClientRect(), e.clientX, e.clientY)
    const prev = points.at(-1)
    if (prev && point[0] === prev[0] && point[1] === prev[1]) return
    points.push(point)
    paint(ctx, current.stroke, Math.max(0, points.length - 2))
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    const current = active.current
    if (current?.id !== e.pointerId) return
    active.current = null
    const past = [...d.past, current.stroke]
    // Flatten older strokes into a single bitmap while retaining recent undo steps.
    if (past.length > 160 || past.reduce((sum, s) => sum + s.points.length, 0) > 75000) {
      const layer = document.createElement('canvas')
      layer.width = width
      layer.height = height
      const ctx = layer.getContext('2d')
      if (ctx) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, width, height)
        if (d.base) ctx.putImageData(d.base, 0, 0)
        const keep = Math.min(80, Math.floor(past.length / 2))
        for (const s of past.splice(0, past.length - keep)) paint(ctx, s)
        void patch({ base: ctx.getImageData(0, 0, width, height), past, future: [] })
        return
      }
    }
    void patch({ past, future: [] })
  }
  function exportPng() {
    canvas.current?.toBlob((blob) => {
      if (!blob) return
      const href = URL.createObjectURL(blob)
      setUrl(href)
      const a = document.createElement('a')
      a.href = href
      a.download = 'galerows.png'
      a.click()
    }, 'image/png')
  }
  return (
    <Frame state={state}>
      <div className="line">
        <input
          type="color"
          aria-label={t('color')}
          value={d.color}
          onChange={(e) => patch({ color: e.target.value, erase: false })}
        />
        <input
          aria-label={t('size')}
          type="range"
          min="2"
          max="90"
          value={d.size}
          onChange={(e) => patch({ size: +e.target.value })}
        />
        <Check label={t('eraser')} value={d.erase} set={(erase) => patch({ erase })} />
      </div>
      <canvas
        aria-label={t('lousa')}
        ref={canvas}
        width={width}
        height={height}
        onPointerDown={begin}
        onPointerMove={draw}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      />
      <div className="line">
        <button disabled={!d.past.length} onClick={() => patch(travel(d, false))}>
          {t('undo')}
        </button>
        <button disabled={!d.future.length} onClick={() => patch(travel(d, true))}>
          {t('redo')}
        </button>
        <button
          onClick={() => {
            if (confirm(t('clearConfirm'))) void patch({ past: [], future: [], base: null })
          }}
        >
          {t('clear')}
        </button>
        <Button onClick={exportPng}>PNG</Button>
      </div>
      {url && (d.past.length > 0 || d.base) && (
        <a href={url} target="_blank" rel="noreferrer">
          {t('openPng')}
        </a>
      )}
    </Frame>
  )
}
