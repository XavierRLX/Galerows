// Preserve the original slices including whitespace. Split an oversized sentence only at word boundaries.
export function paginate(text: string, locale: string, fits: (value: string) => boolean) {
  const pages: string[] = []
  let current = ''
  function append(chunk: string) {
    if (current && !fits(current + chunk)) {
      pages.push(current)
      current = ''
    }
    current += chunk
  }
  const sentences =
    typeof Intl.Segmenter === 'function'
      ? Array.from(
          new Intl.Segmenter(locale, { granularity: 'sentence' }).segment(text),
          (part) => part.segment,
        )
      : [text]
  for (const sentence of sentences) {
    if (fits(sentence)) append(sentence)
    else for (const word of sentence.match(/\S+\s*|\s+/g) ?? []) append(word)
  }
  return [...pages, current]
}
