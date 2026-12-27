import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPackagedTop10Decks, loadTop10Deck, resolvePackagedTop10Deck } from './top10Content.service'
import { validateDeckParity, validateTop10Deck } from './top10Content.validator'

describe('Top 10 content', () => {
  it('validates every packaged locale and keeps card IDs in parity', () => {
    const decks = getPackagedTop10Decks()
    expect(decks).toHaveLength(3)
    expect(decks.every((deck) => validateTop10Deck(deck, deck.locale).valid)).toBe(true)
    expect(validateDeckParity(decks)).toEqual({ valid: true, errors: [] })
    expect(decks[0].cards).toHaveLength(100)
    expect(decks[0].cards.every((card) => card.answers.length === 10)).toBe(true)
  })

  it('rejects cards without exactly 10 answers', () => {
    const deck = structuredClone(getPackagedTop10Decks()[0])
    deck.cards[0].answers.pop()
    const result = validateTop10Deck(deck)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('$.cards[0].answers deve ter exatamente 10 respostas.')
  })

  it('rejects duplicate and out-of-range ranks', () => {
    const duplicate = structuredClone(getPackagedTop10Decks()[0])
    duplicate.cards[0].answers[1].rank = 1
    expect(validateTop10Deck(duplicate).errors).toContain('$.cards[0].answers[1].rank está duplicado.')

    const invalid = structuredClone(getPackagedTop10Decks()[0])
    invalid.cards[0].answers[0].rank = 11 as 1
    expect(validateTop10Deck(invalid).errors).toContain('$.cards[0].answers[0].rank deve ser um inteiro entre 1 e 10.')
  })

  it('rejects non-numeric card IDs', () => {
    const deck = structuredClone(getPackagedTop10Decks()[0]) as unknown as { cards: Array<{ id: unknown }> }
    deck.cards[0].id = 'geo'
    expect(validateTop10Deck(deck).errors).toContain('$.cards[0].id deve ser um inteiro positivo.')
  })

  it('falls back to pt-BR when the selected packaged locale is invalid', () => {
    const decks = getPackagedTop10Decks()
    const sources = Object.fromEntries(decks.map((deck) => [deck.locale, deck])) as Record<'pt-BR' | 'en-US' | 'es-419', unknown>
    sources['en-US'] = { broken: true }
    const result = resolvePackagedTop10Deck('en-US', sources)
    expect(result.source).toBe('fallback')
    expect(result.deck.locale).toBe('pt-BR')
    expect(result.warnings.length).toBeGreaterThan(0)
  })
})

describe('Top 10 V2', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('keeps the agreed mix and ten answers per card in every locale', () => {
    for (const deck of getPackagedTop10Decks()) {
      expect(deck.version).toBe(2)
      expect(deck.cards.flatMap(card => card.answers)).toHaveLength(1000)
      const count = (field: 'difficulty' | 'category') => {
        const counts: Record<string, number> = {}
        for (const card of deck.cards) {
          const key = card[field] ?? 'missing'
          counts[key] = (counts[key] ?? 0) + 1
        }
        return counts
      }
      expect(count('difficulty')).toEqual({ easy: 45, medium: 40, hard: 15 })
      expect(count('category')).toEqual({
        screen: 12, music: 10, history: 8, geo: 10, brazil: 10, food: 8,
        games: 8, sport: 10, nature: 8, science: 6, life: 10,
      })
      for (const card of deck.cards) {
        expect(card.period).toMatch(/^\d{4}(-\d{2}-\d{2}|–\d{4})?$/)
        expect(card.answers.every(answer => answer.note?.trim())).toBe(true)
      }
    }
  })

  it('rejects repeated IDs, questions, names, invalid sources, ties and wrong ordering', () => {
    const deck = structuredClone(getPackagedTop10Decks()[0])
    const [first, second] = deck.cards
    second.id = first.id
    second.question = first.question.toUpperCase()
    first.period = 'hoje'
    first.source = ''
    first.url = 'file:///offline'
    first.answers[1].label = first.answers[0].label
    first.answers[2].value = first.answers[1].value
    first.answers[4].value = Number.MAX_VALUE
    second.answers[0].aliases = [second.answers[1].label]
    delete second.answers[2].value
    const result = validateTop10Deck(deck)
    expect(result.valid).toBe(false)
    for (const field of ['.id', '.question', '.period', '.source', '.url', 'answers[1]', 'answers[2]', 'answers[4]', '.value']) {
      expect(result.errors.some(error => error.includes(field))).toBe(true)
    }
    expect(result.errors.filter(error => error.includes('vazio ou duplicado'))).toHaveLength(3)
  })

  it('rejects a numeric mismatch between locales even if ranks match', () => {
    const decks = structuredClone(getPackagedTop10Decks())
    decks[1].cards[0].answers[0].value = 9999999999
    expect(validateDeckParity(decks).valid).toBe(false)
  })

  it('loads both current and legacy data without a network request', async () => {
    const fetch = vi.fn().mockRejectedValue(new Error('offline'))
    vi.stubGlobal('fetch', fetch)
    for (const locale of ['pt-BR', 'en-US', 'es-419'] as const) {
      expect((await loadTop10Deck(locale)).deck.cards).toHaveLength(100)
      expect((await loadTop10Deck(locale, 1)).deck.cards).toHaveLength(50)
    }
    expect(fetch).not.toHaveBeenCalled()
  })
})
