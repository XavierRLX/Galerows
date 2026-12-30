import { z } from 'zod'
export const width = 1000,
  height = 1200
const point = z.tuple([z.number(), z.number()])
const brush = { color: z.string(), size: z.number().positive(), erase: z.boolean() }
const stroke = z.object({ ...brush, points: z.array(point) })
export type Stroke = z.infer<typeof stroke>
export const board = z.object({
  ...brush,
  base: z
    .custom<ImageData>(
      (v) =>
        typeof ImageData !== 'undefined' &&
        v instanceof ImageData &&
        v.width === width &&
        v.height === height,
    )
    .nullable()
    .default(null),
  past: z.array(stroke),
  future: z.array(stroke),
})
type Board = z.infer<typeof board>
export function travel(b: Board, redo: boolean) {
  const from = redo ? b.future : b.past
  const last = from.at(-1)
  if (!last) return b
  return redo
    ? { past: [...b.past, last], future: from.slice(0, -1) }
    : { past: from.slice(0, -1), future: [...b.future, last] }
}
export function position(rect: DOMRect, x: number, y: number): [number, number] {
  return [
    Math.round(((x - rect.left) * width) / rect.width),
    Math.round(((y - rect.top) * height) / rect.height),
  ]
}
export function paint(ctx: CanvasRenderingContext2D, s: Stroke, start = 0) {
  const p = s.points[start]
  if (!p) return
  ctx.fillStyle = ctx.strokeStyle = s.erase ? '#ffffff' : s.color
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = s.size
  ctx.beginPath()
  if (!start) {
    ctx.arc(...p, s.size / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
  }
  ctx.moveTo(...p)
  for (let i = start + 1; i < s.points.length; i++) ctx.lineTo(...s.points[i])
  ctx.stroke()
}
