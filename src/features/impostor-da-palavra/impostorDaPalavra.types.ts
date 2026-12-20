import type { SupportedLocale } from '../../i18n'
import type { GameParticipant } from '../players/players.types'

export type ImpostorDaPalavraPhase = 'role-pass' | 'conversation-intro' | 'clue-turn' | 'discussion' | 'accusation' | 'final-guess' | 'manual-score' | 'round-summary' | 'finished'
export type ImpostorMode = 'no-word' | 'hint' | 'alternate-word'
export type ConversationMode = 'one-word' | 'guided-questions'

export type ImpostorDaPalavraConfig = {
  impostorMode: ImpostorMode
  conversationMode: ConversationMode
  timerSeconds?: 0 | 120 | 180 | 300
  scoringMode?: 'classic' | 'individual'
}

export type ImpostorDaPalavraAward = {
  participantId: string
  points: number
}

export type ImpostorDaPalavraRoundResult = {
  round: number
  cardId: string
  impostorId: string
  accusedParticipantId: string
  accusationCorrect: boolean
  finalGuessCorrect: boolean | null
  awards: ImpostorDaPalavraAward[]
}

export type ImpostorDaPalavraOpeningHistory = {
  schemaVersion: 1
  cardId: string
  speakerIdentity: string
}

export type ImpostorDaPalavraBriefing =
  | { kind: 'word'; word: string }
  | { kind: 'impostor' }
  | { kind: 'impostor-hint'; hint: string }

export type ImpostorDaPalavraSession = {
  schemaVersion: 1
  id: string
  gameId: 'impostor-da-palavra'
  deckId: string
  deckVersion: number
  locale: SupportedLocale
  phase: ImpostorDaPalavraPhase
  participants: GameParticipant[]
  config: ImpostorDaPalavraConfig
  timerStartedAt?: number | null // optional to preserve stored sessions from earlier releases
  pendingFinalGuessCorrect?: boolean | null
  scores: Record<string, number>
  round: number
  // Web stores only draws through the current round. Older rounds are immutable.
  cycleFromRound?: number
  impostorQueue: string[]
  currentImpostorId: string
  currentCardId: string
  cardQueue: string[]
  usedCardIds: string[]
  rolePassOrder: string[]
  rolePassIndex: number
  speakingOrder: string[]
  clueTurnIndex: number
  questionAssignments: Record<string, string>
  accusedParticipantId: string | null
  lastRoundResult: ImpostorDaPalavraRoundResult | null
  createdAt: string
  updatedAt: string
}
