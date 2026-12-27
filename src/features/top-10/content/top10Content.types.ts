import type { ContentManifest } from '../../content/content.types'

export type Top10Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export type Top10Answer = {
  rank: Top10Rank
  label: string
  note?: string
  value?: number
  aliases?: string[]
}

export type Top10Card = {
  id: number
  // Optional only for resuming decks packaged before version 2.
  category?: string
  difficulty?: 'easy' | 'medium' | 'hard'
  direction?: 'asc' | 'desc'
  unit?: string
  period?: string
  source?: string
  url?: string
  curiosity?: string
  theme: string
  question: string
  answers: Top10Answer[]
}

export type Top10Deck = ContentManifest<Top10Card>
